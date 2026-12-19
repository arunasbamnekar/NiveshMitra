"""NiveshMitra Agent: plans, picks tools, executes, self-corrects, and logs every step.

Two modes:
  llm      - a real LLM (Google Gemini API, tool calling) does the reasoning and chooses tools.
  offline  - a scripted planner for testing without an API key. It follows the same tool
             loop but its 'reasoning' is fixed rules, NOT a language model.
"""
import os, re, json, uuid, time, datetime, urllib.request, urllib.error
from db import get_conn, init_db
from tools import TOOLS, TOOL_SCHEMAS
from compliance import check_request
from google import genai
from google.genai import types

GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite")
MAX_STEPS = 14

SYSTEM_PROMPT = """You are NiveshMitra Agent, an assistant for a small-town mutual fund distributor / insurance agent in India.
Clients speak Marathi or Hindi. Work autonomously toward the goal using the tools.
Rules:
1. Start with a short numbered plan, then execute it with tool calls.
2. Use check_renewals, rank_clients and draft_message to prepare follow-ups. Write messages in the client's language.
3. ALWAYS run compliance_check on a message before schedule_message. If it fails, rewrite the message and check again.
4. Never recommend, compare or suggest buying/selling/switching products. Never promise or hint at returns. No pressure language.
   If asked to, refuse politely and say a licensed advisor should be consulted.
5. If a tool returns nothing useful (for example no renewals), adapt (for example widen the date window) and say why.
6. Messages are only scheduled for the distributor's approval. Finish with a short summary in English."""


def log(run_id, event, detail, uid=None):
    conn = get_conn()
    conn.execute("INSERT INTO audit_log (user_id, ts, run_id, event, detail) VALUES (?,?,?,?,?)",
                 (uid, datetime.datetime.now().isoformat(timespec="seconds"), run_id, event, json.dumps(detail, ensure_ascii=False, default=str)))
    conn.commit(); conn.close()


class Run:
    def __init__(self, goal, mode, uid):
        self.uid = uid; self.id = uuid.uuid4().hex[:8]; self.goal = goal; self.mode = mode
        self.events = []; self.scheduled = []; self.final = ""; self.cb = None

    def emit(self, type_, **kw):
        ev = {"step": len(self.events) + 1, "type": type_, **kw}
        self.events.append(ev); log(self.id, type_, kw, self.uid)
        if self.cb:
            self.cb(ev)
            if self.mode == "offline": time.sleep(0.25)  # lets the UI show steps one by one
        return ev

    def call_tool(self, name, args):
        self.emit("tool_call", tool=name, args=args)
        try:
            result = TOOLS[name](self.uid, **{k: v for k, v in args.items() if k != "uid"})
        except Exception as e:  # tool errors go back to the agent, they do not crash the run
            result = {"error": str(e)}
        self.emit("tool_result", tool=name, result=result)
        if name == "schedule_message" and result.get("status") == "pending_approval":
            self.scheduled.append(result["scheduled_id"])
        return result

    def summary(self):
        return {"run_id": self.id, "mode": self.mode, "goal": self.goal, "events": self.events,
                "final": self.final, "scheduled_ids": self.scheduled}


# ---------------- offline (scripted) planner ----------------
def _days_from_goal(goal):
    g = goal.lower()
    m = re.search(r"(\d+)\s*(day|days|à¤¦à¤¿à¤µà¤¸|à¤¦à¤¿à¤¨)", g)
    if m: return int(m.group(1))
    if "today" in g or "à¤†à¤œ" in g: return 1
    if "month" in g or "à¤®à¤¹à¤¿à¤¨" in g: return 30
    return 7


def run_offline(run, top_n=5):
    goal = run.goal; days = _days_from_goal(goal)
    style = "persuasive" if re.search(r"persuasi|convincing|pressure|urgent push", goal, re.I) else "friendly"
    run.emit("plan", text=f"1) find clients with renewals in the next {days} day(s)  2) rank by urgency  3) draft messages in each client's language  "
                          f"4) compliance-check every draft and fix failures  5) schedule for approval  6) summarise")
    res = run.call_tool("check_renewals", {"days": days})
    if res["count"] == 0:
        run.emit("decision", text=f"No renewals in {days} days, widening the window to 30 days.")
        res = run.call_tool("check_renewals", {"days": 30}); days = 30
    ids = [c["id"] for c in res["clients"]]
    allr = run.call_tool("rank_clients", {"client_ids": ids})["ranked"]
    skipped = [c["name"] for c in allr if not c["consent"]]
    if skipped:
        run.emit("decision", text="Skipped, no consent to be messaged: " + ", ".join(skipped))
    ranked = [c for c in allr if c["consent"]][:top_n]
    run.emit("decision", text=f"Contacting the top {len(ranked)} of {len(ids)} clients first: " + ", ".join(c["name"] for c in ranked))
    ok_count = fixed = 0
    for c in ranked:
        d = run.call_tool("draft_message", {"client_id": c["id"], "style": style})
        msg = d["message"]; attempts = 0
        while True:
            chk = run.call_tool("compliance_check", {"message": msg})
            if chk["ok"]:
                break
            attempts += 1
            run.emit("self_correct", text=f"Draft for {c['name']} failed the guard ({', '.join(v['rule'] for v in chk['violations'])}). Rewriting in a factual style.")
            if attempts > 2:
                msg = None; break
            msg = run.call_tool("draft_message", {"client_id": c["id"], "style": "friendly"})["message"]; fixed += 1
        if msg is None:
            run.emit("decision", text=f"Skipped {c['name']}: could not produce a compliant message."); continue
        r = run.call_tool("schedule_message", {"client_id": c["id"], "message": msg, "send_date": datetime.date.today().isoformat()})
        ok_count += r.get("status") == "pending_approval"
    run.final = (f"Prepared {ok_count} follow-up message(s) for clients with renewals in the next {days} days, "
                 f"{fixed} draft(s) were corrected by the compliance guard. All are waiting for your approval.")
    run.emit("final", text=run.final)



# ---------------- LLM mode (Gemini API, function calling) ----------------

def call_llm(contents):
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise RuntimeError("GEMINI_API_KEY is missing.")

    client = genai.Client(api_key=key)

    declarations = [
        types.FunctionDeclaration(
            name=s["name"],
            description=s.get("description", ""),
            parameters=s.get("input_schema", {
                "type": "object",
                "properties": {}
            })
        )
        for s in TOOL_SCHEMAS
    ]

    config = types.GenerateContentConfig(
        system_instruction=SYSTEM_PROMPT,
        tools=[types.Tool(function_declarations=declarations)],
        max_output_tokens=1500,
        temperature=0.2
    )

    try:
        return client.models.generate_content(
            model=GEMINI_MODEL,
            contents=contents,
            config=config
        )
    except Exception as exc:
        raise RuntimeError(f"Gemini API error: {str(exc)[:300]}") from exc


def run_llm(run, llm=call_llm):
    contents = [
        types.Content(
            role="user",
            parts=[types.Part.from_text(
                text=(
                    f"Today is {datetime.date.today().isoformat()}. "
                    f"Goal from the distributor: {run.goal}"
                )
            )]
        )
    ]

    first_text = True

    for _ in range(MAX_STEPS):
        response = llm(contents)

        if not getattr(response, "candidates", None):
            raise RuntimeError("Gemini returned no response candidates.")

        model_content = response.candidates[0].content
        if model_content is None:
            raise RuntimeError("Gemini returned an empty response.")

        contents.append(model_content)
        response_parts = model_content.parts or []
        function_responses = []
        function_called = False
        final_text = []

        for part in response_parts:
            if part.text:
                text_value = part.text.strip()
                if text_value:
                    run.emit(
                        "plan" if first_text else "thought",
                        text=text_value
                    )
                    first_text = False
                    final_text.append(text_value)

            function_call = part.function_call
            if function_call and function_call.name:
                function_called = True
                name = function_call.name
                args = dict(function_call.args or {})

                if name in TOOLS:
                    result = run.call_tool(name, args)
                else:
                    result = {"error": "Unknown tool"}

                function_responses.append(
                    types.Part.from_function_response(
                        name=name,
                        response={"result": result}
                    )
                )

        if not function_called:
            run.final = " ".join(final_text).strip()
            if not run.final:
                run.final = "The AI could not generate a final response."
            run.emit("final", text=run.final)
            return

        contents.append(
            types.Content(
                role="user",
                parts=function_responses
            )
        )

    run.final = "Stopped after the maximum number of steps."
    run.emit("final", text=run.final)

def run_agent(goal, uid, mode="auto", llm=None, on_event=None):
    init_db()
    if mode == "auto":
        mode = "llm"
    run = Run(goal, mode, uid); run.cb = on_event
    run.emit("goal", text=goal)
    guard = check_request(goal)  # input guard, runs before any reasoning
    if not guard["ok"]:
        rules = {v["rule"] for v in guard["violations"]}
        if rules & {"advice_seeking", "product_recommendation", "unsuitable_advice"}:
            why = "I can't recommend or compare products or advise on buying, selling or switching."
        elif rules & {"guaranteed_returns", "return_claim"}:
            why = "I can't promise or quote returns, because every investment and policy carries risk."
        else:
            why = "I can't use pressure or urgency tactics with clients."
        run.final = (why + " Please consult a licensed investment advisor for product advice. "
                     "I can still prepare factual renewal reminders for your clients.")
        run.emit("refusal", text=run.final, violations=guard["violations"])
        return run.summary()
    if mode == "llm":
        try:
            run_llm(run, llm or call_llm)
        except Exception as ex:
            # Never pretend a scripted response is an LLM response.
            run.emit("llm_error", text="LLM unavailable: " + str(ex)[:180])
            run.final = "The AI model is currently unavailable. No automated fallback was used. Check your LLM API key, model name, quota and network connection, then try again."
            run.emit("final", text=run.final)
    else:
        run_offline(run)
    return run.summary()


if __name__ == "__main__":
    import sys
    goal = " ".join(sys.argv[1:]) or "Prepare this week's follow-ups"
    uid = get_conn().execute("SELECT id FROM users WHERE username='demo'").fetchone()[0]  # run db.py first
    out = run_agent(goal, uid)
    print(f"[mode: {out['mode']}]")
    for e in out["events"]:
        if e["type"] == "tool_result":
            r = e["result"]; line = f"{e['tool']} -> " + (f"{r['count']} client(s)" if "count" in r else r.get("status") or ("ok" if r.get("ok") else "FAILED: " + ", ".join(v["rule"] for v in r.get("violations", []))) if isinstance(r, dict) else str(r))
            if "ranked" in r: line = f"{e['tool']} -> ranked {len(r['ranked'])} client(s)"
            if "message" in r: line = f"{e['tool']} -> {r['message'][:80]}"
        else:
            line = e.get("text") or f"{e.get('tool')} {json.dumps(e.get('args') or '', ensure_ascii=False)}"
        print(f"{e['step']:>2}. {e['type']:<12} {line[:150]}")
    print("\nFINAL:", out["final"])
