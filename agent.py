"""NiveshMitra Agent: plans, picks tools, executes, self-corrects, and logs every step.

Two modes:
  llm      - a real LLM (Anthropic API, tool calling) does the reasoning and chooses tools.
  offline  - a scripted planner for testing without an API key. It follows the same tool
             loop but its 'reasoning' is fixed rules, NOT a language model.
"""
import os, re, json, uuid, time, datetime, urllib.request, urllib.error
from db import get_conn, init_db
from tools import TOOLS, TOOL_SCHEMAS
from compliance import check_request

MODEL = os.environ.get("NIVESHMITRA_MODEL", "claude-sonnet-5-5")
MAX_STEPS = 14

SYSTEM_PROMPT = """You are NiveshMitra Agent, an assistant for a small-town mutual fund distributor / insurance agent in India.
Work autonomously toward the goal using the tools.

Rules:
1. Start with a short numbered plan, then execute it with tool calls.
2. Write messages in each client's recorded language.
3. ALWAYS run compliance_check on a message before schedule_message.
4. Never recommend, compare or suggest buying/selling/switching products.
5. Never promise or hint at returns. Never use pressure language.
6. Messages are only scheduled for the distributor's approval.
7. Write all user-facing plans, explanations, decisions, refusals and final summaries in the response language specified by the user. Do not force English summaries."""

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
    m = re.search(r"(\d+)\s*(day|days|दिवस|दिन)", g)
    if m: return int(m.group(1))
    if "today" in g or "आज" in g: return 1
    if "month" in g or "महिन" in g: return 30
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


# ---------------- LLM mode (Anthropic Messages API, tool calling) ----------------
def call_llm(messages, system_prompt=None):
    key = os.environ.get("ANTHROPIC_API_KEY")
    body = json.dumps({
    "model": MODEL,
    "max_tokens": 1500,
    "system": system_prompt or SYSTEM_PROMPT,
    "tools": TOOL_SCHEMAS,
    "messages": messages
    }).encode()
    req = urllib.request.Request("https://api.anthropic.com/v1/messages", data=body, method="POST",
                                 headers={"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"LLM API error {e.code}: {e.read().decode()[:300]}")



def run_llm(run, llm=call_llm, response_language="mr"):
    language_names = {
        "mr": "Marathi",
        "hi": "Hindi",
        "en": "English"
    }

    language_name = language_names.get(response_language, "Marathi")

    instruction = (
        f"Respond to the distributor in {language_name}. "
        "All plans, explanations, decisions and final summaries "
        "must use this language. Keep client messages in their "
        "recorded language."
    )

    messages = [{
        "role": "user",
        "content": (
            f"Today is {datetime.date.today().isoformat()}. "
            f"Goal from the distributor: {run.goal}\n"
            f"{instruction}"
        )
    }]

    first_text = True

    for _ in range(MAX_STEPS):

        if llm is call_llm:
            resp = llm(
                messages,
                system_prompt=SYSTEM_PROMPT + "\n" + instruction
            )
        else:
            resp = llm(
                messages,
                system_prompt=SYSTEM_PROMPT + "\n" + instruction
            )

        messages.append({
            "role": "assistant",
            "content": resp["content"]
        })

        results = []

        for block in resp["content"]:

            if block["type"] == "text" and block["text"].strip():
                run.emit(
                    "plan" if first_text else "thought",
                    text=block["text"].strip()
                )
                first_text = False

            elif block["type"] == "tool_use":
                out = (
                    run.call_tool(block["name"], block["input"])
                    if block["name"] in TOOLS
                    else {"error": "unknown tool"}
                )

                results.append({
                    "type": "tool_result",
                    "tool_use_id": block["id"],
                    "content": json.dumps(
                        out,
                        ensure_ascii=False,
                        default=str
                    )
                })

        if resp.get("stop_reason") != "tool_use" or not results:
            run.final = " ".join(
                b["text"]
                for b in resp["content"]
                if b["type"] == "text"
            ).strip()

            run.emit("final", text=run.final)
            return

        messages.append({
            "role": "user",
            "content": results
        })

    run.final = "Stopped after the maximum number of steps."
    run.emit("final", text=run.final)



def detect_response_language(text):
    text = text or ""

    # English: no Devanagari characters
    if not re.search(r"[\u0900-\u097F]", text):
        return "en"

    # Common Marathi words
    marathi_words = [
        "आहे", "आहेत", "मला", "माझे", "माझ्या",
        "करा", "करायचे", "काय", "नाही", "साठी",
        "मध्ये", "तुम्ही", "माझा", "द्या"
    ]

    # Common Hindi words
    hindi_words = [
        "है", "हैं", "मुझे", "मेरा", "मेरी",
        "करें", "क्या", "नहीं", "लिए", "में",
        "आप", "चाहिए", "बताइए"
    ]

    marathi_score = sum(word in text for word in marathi_words)
    hindi_score = sum(word in text for word in hindi_words)

    if marathi_score > hindi_score:
        return "mr"

    if hindi_score > marathi_score:
        return "hi"

    return "mr"


def run_agent(goal, uid, mode="auto", llm=None, on_event=None, response_language="mr"):
    init_db()

    if response_language == "auto":
        response_language = detect_response_language(goal)

    if mode == "auto":
        mode = "llm" if os.environ.get("ANTHROPIC_API_KEY") else "offline"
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
            run_llm(
    run,
    llm or call_llm,
    response_language=response_language
)
        except Exception as ex:  # safe fallback: plain template messages, still guarded
            run.emit("decision", text="AI unavailable (" + str(ex)[:80] + "). Switching to safe template mode.")
            run.mode = "offline"; run_offline(run)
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
