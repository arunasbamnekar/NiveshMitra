
from pathlib import Path
import shutil

p = Path("tools.py")
s = p.read_text(encoding="utf-8")

# Create a fresh backup before editing
backup = Path("tools_before_rank_function_update_v2.py")
shutil.copy2(p, backup)

start = s.index("def rank_clients(")
end = s.index("_LABEL =", start)

new_function = '''def rank_clients(uid, client_ids=None):
    conn = get_conn()
    ranked = []
    consent_pending = []

    try:
        rows = conn.execute(
            "SELECT * FROM clients WHERE user_id=?",
            (uid,)
        ).fetchall()

        for r in rows:
            d = _row(r)

            if not d["consent"]:
                d["priority_score"] = 0
                d["communication_allowed"] = False
                d["reason"] = "Consent missing. Do not contact until consent is obtained."
                consent_pending.append(d)
                continue

            d["communication_allowed"] = True
            d["priority_score"] = 0
            d["reason"] = (
                f"Renews in {d['days_left']} day(s); "
                f"last contacted {d['last_contacted_days_ago']} days ago"
            )
            ranked.append(d)

    finally:
        conn.close()

    ranked.sort(key=lambda x: (
        x["days_left"],
        -x["last_contacted_days_ago"],
        -x["amount"]
    ))

    consent_pending.sort(key=lambda x: x["days_left"])

    return {
        "total_clients": len(ranked) + len(consent_pending),
        "ranked_count": len(ranked),
        "ranked": ranked,
        "consent_pending_count": len(consent_pending),
        "consent_pending": consent_pending,
        "communication_note": (
            "Only clients with consent may be contacted. "
            "Never contact clients in consent_pending."
        )
    }


'''

updated = s[:start] + new_function + s[end:]

# Validate before saving
compile(updated, "tools.py", "exec")

p.write_text(updated, encoding="utf-8")

print("Rank function updated successfully.")
print("Syntax check: PASSED")
print("Backup:", backup)

# Update rank_clients tool schema
old_schema = '''    {"name": "rank_clients", "description": "Rank clients by urgency (days left, time since last contact, amount).",
     "input_schema": {"type": "object", "properties": {"client_ids": {"type": "array", "items": {"type": "integer"}}}, "required": ["client_ids"]}},'''

new_schema = '''    {"name": "rank_clients", "description": "Rank all clients belonging to the signed-in user by renewal urgency. Consent-pending clients are returned separately and must never be contacted.",
     "input_schema": {"type": "object", "properties": {}, "required": []}},'''

current = p.read_text(encoding="utf-8")

if old_schema not in current:
    raise ValueError("Expected rank_clients schema not found. No schema changes made.")

updated = current.replace(old_schema, new_schema, 1)
compile(updated, "tools.py", "exec")
p.write_text(updated, encoding="utf-8")

print("Tool schema updated.")
print("Syntax check: PASSED")