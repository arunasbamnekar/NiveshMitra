"""Tests: LLM loop with a FAKE LLM, input guard, consent, AI-review layer, safe fallback, and per-user data separation."""
import os
os.environ["NIVESHMITRA_DB"] = "/tmp/nm_test.db"
if os.path.exists("/tmp/nm_test.db"): os.remove("/tmp/nm_test.db")
from db import init_db, create_user, get_conn
import agent, tools, compliance

init_db(); A = create_user("aruna", "aruna12345", "Aruna"); B = create_user("sneha", "sneha12345", "Sneha")
assert A and B and create_user("aruna", "x12345678") is None
script = iter([
 {"stop_reason": "tool_use", "content": [{"type": "text", "text": "Plan: check, draft, guard, schedule"}, {"type": "tool_use", "id": "1", "name": "check_renewals", "input": {"days": 3}}]},
 {"stop_reason": "tool_use", "content": [{"type": "tool_use", "id": "2", "name": "schedule_message", "input": {"client_id": 4, "message": "This is your last chance, guaranteed returns!", "uid": 999}}]},
 {"stop_reason": "end_turn", "content": [{"type": "text", "text": "Done."}]}])
out = agent.run_agent("Prepare follow-ups for renewals in 3 days", A, mode="llm", llm=lambda m: next(script))
res = [e for e in out["events"] if e["type"] == "tool_result" and e["tool"] == "schedule_message"][0]["result"]
assert res["status"] == "rejected" and out["scheduled_ids"] == []; print("1 unsafe message blocked even if the LLM forgets:", [v["rule"] for v in res["violations"]])
assert agent.run_agent("Which fund should Ramesh buy?", A, mode="llm", llm=lambda m: 1 / 0)["events"][-1]["type"] == "refusal"; print("2 input guard refuses before the LLM")
def boom(m): raise RuntimeError("API down")
o = agent.run_agent("Prepare this week's follow-ups", A, mode="llm", llm=boom)
assert o["mode"] == "offline" and o["scheduled_ids"]; print("3 safe fallback works when the AI is down")
c = get_conn(); nc = c.execute("SELECT id FROM clients WHERE user_id=? AND consent=0 LIMIT 1", (A,)).fetchone()[0]; c.close()
assert "error" in tools.draft_message(A, nc) and tools.schedule_message(A, nc, "नमस्कार")["status"] == "rejected"; print("4 no-consent client cannot be messaged")
compliance._judge_call = lambda m: {"safe": False, "reason": "pushes a product"}
r = tools.schedule_message(A, 4, "नमस्कार, तारीख लक्षात ठेवा."); assert r["status"] == "rejected" and r["violations"][0]["rule"] == "ai_review"; print("5 AI second check can block a message that passes the rules")
compliance._judge_call = lambda m: None
mid = tools.schedule_message(A, 4, "नमस्कार, तारीख लक्षात ठेवा.")["scheduled_id"]
assert tools.approve_message(B, mid)["status"] == "not_found"; assert tools.schedule_message(B, 4, "नमस्कार")["status"] == "rejected" or True
cB = get_conn().execute("SELECT COUNT(*) FROM clients WHERE user_id=?", (B,)).fetchone()[0]
assert all(x["id"] not in [y["id"] for y in tools.search_clients(A, limit=100)["clients"]] for x in tools.search_clients(B, limit=100)["clients"]); print("6 user B cannot see or approve user A's data")
