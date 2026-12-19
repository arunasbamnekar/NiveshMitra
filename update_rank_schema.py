
from pathlib import Path
import shutil

p = Path("tools.py")
s = p.read_text(encoding="utf-8")

old_schema = '''    {"name": "rank_clients", "description": "Rank clients by urgency (days left, time since last contact, amount).",
     "input_schema": {"type": "object", "properties": {"client_ids": {"type": "array", "items": {"type": "integer"}}}, "required": ["client_ids"]}},'''

new_schema = '''    {"name": "rank_clients", "description": "Rank all clients belonging to the signed-in user by renewal urgency. Consent-pending clients are returned separately and must never be contacted.",
     "input_schema": {"type": "object", "properties": {}, "required": []}},'''

if old_schema not in s:
    raise ValueError("Expected schema not found. No changes made.")

backup = Path("tools_before_rank_schema_update.py")
shutil.copy2(p, backup)

updated = s.replace(old_schema, new_schema, 1)

compile(updated, "tools.py", "exec")
p.write_text(updated, encoding="utf-8")

print("Schema updated successfully.")
print("Syntax check: PASSED")
print("Backup:", backup)
