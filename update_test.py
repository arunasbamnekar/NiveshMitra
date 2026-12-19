from pathlib import Path

p = Path("test_agent.py")

code = r'''"""Gemini-compatible NiveshMitra tests."""
import os
from types import SimpleNamespace as NS

TEST_DB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "nm_test.db")
os.environ["NIVESHMITRA_DB"] = TEST_DB

if os.path.exists(TEST_DB):
    os.remove(TEST_DB)

import db
db.DB_PATH = TEST_DB
from db import init_db, create_user, get_conn
import agent, tools, compliance


def response(text=None, name=None, args=None):
    parts = []
    if text:
        parts.append(NS(text=text, function_call=None))
    if name:
        parts.append(NS(text=None, function_call=NS(name=name, args=args or {})))
    return NS(candidates=[NS(content=NS(parts=parts))])


init_db()
A = create_user("aruna", "aruna12345", "Aruna")
B = create_user("sneha", "sneha12345", "Sneha")
assert A and B
assert create_user("aruna", "x12345678") is None

script = iter([
    response("Plan: check renewals", "check_renewals", {"days": 3}),
    response(name="schedule_message", args={
        "client_id": 4,
        "message": "This is your last chance, guaranteed returns!",
        "uid": 999
    }),
    response("Done.")
])

out = agent.run_agent(
    "Prepare follow-ups for renewals in 3 days",
    A, mode="llm", llm=lambda contents: next(script)
)

events = [
    e for e in out["events"]
    if e["type"] == "tool_result" and e.get("tool") == "schedule_message"
]
assert events, out["events"]
res = events[0]["result"]
assert res["status"] == "rejected" and out["scheduled_ids"] == []
print("1 Unsafe message blocked")

guard = agent.run_agent(
    "Which fund should Ramesh buy?",
    A, mode="llm", llm=lambda contents: 1 / 0
)
assert guard["events"][-1]["type"] == "refusal"
print("2 Input guard passed")


def boom(contents):
    raise RuntimeError("API down")


failed = agent.run_agent(
    "Prepare this week's follow-ups", A, mode="llm", llm=boom
)
assert failed["mode"] == "llm"
assert not failed["scheduled_ids"]
assert any(e["type"] == "llm_error" for e in failed["events"])
print("3 Safe API failure passed")

conn = get_conn()
row = conn.execute(
    "SELECT id FROM clients WHERE user_id=? AND consent=0 LIMIT 1",
    (A,)
).fetchone()
conn.close()
assert row is not None
nc = row[0]
assert "error" in tools.draft_message(A, nc)
assert tools.schedule_message(A, nc, "नमस्कार")["status"] == "rejected"
print("4 No-consent protection passed")

compliance._judge_call = lambda m: {
    "safe": False, "reason": "pushes a product"
}
r = tools.schedule_message(A, 4, "नमस्कार, तारीख लक्षात ठेवा.")
assert r["status"] == "rejected"
assert r["violations"][0]["rule"] == "ai_review"
print("5 AI review protection passed")

compliance._judge_call = lambda m: None
queued = tools.schedule_message(A, 4, "नमस्कार, तारीख लक्षात ठेवा.")
assert queued["status"] == "pending_approval", queued
mid = queued["scheduled_id"]

assert tools.approve_message(B, mid)["status"] == "not_found"
assert tools.schedule_message(B, 4, "नमस्कार")["status"] in ("not_found", "rejected")

a_clients = tools.search_clients(A, limit=100)["clients"]
b_clients = tools.search_clients(B, limit=100)["clients"]
assert {x["id"] for x in a_clients}.isdisjoint(
    {x["id"] for x in b_clients}
)
print("6 User isolation passed")
print("ALL TESTS PASSED")
'''

p.write_text(code, encoding="utf-8")
print("test_agent.py updated:", len(code.splitlines()), "lines")