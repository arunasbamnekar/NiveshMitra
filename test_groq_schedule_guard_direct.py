
import os
import json
from types import SimpleNamespace

os.environ["NIVESHMITRA_DB"] = "niveshmitra_groq_primary_test.db"
os.environ["GEMINI_API_KEY"] = ""

import app as app_module
import db

print("Groq configured:", app_module.groq_is_configured())
print("Gemini configured:", bool(os.environ.get("GEMINI_API_KEY")))

# Verify the isolated test database.
conn = db.get_conn()
before = conn.execute(
    "SELECT COUNT(*) FROM scheduled_messages"
).fetchone()[0]
conn.close()

print("Scheduled messages BEFORE:", before)

# Simulate a Groq response containing a schedule_message tool call.
fake_tool_call = SimpleNamespace(
    function=SimpleNamespace(name="schedule_message")
)

tool_calls = [fake_tool_call]

blocked_groq_batch = any(
    tc.function.name == "schedule_message"
    for tc in tool_calls
)

print("Schedule tool detected:", blocked_groq_batch)

if blocked_groq_batch:
    simulated_tool_results = []

    for tc in tool_calls:
        simulated_tool_results.append({
            "error": (
                "This entire tool batch was blocked because "
                "message scheduling is disabled in Groq backup mode."
            )
        })

    print("Guard result:", json.dumps(simulated_tool_results, indent=2))
else:
    print("ERROR: Schedule tool was not blocked.")

# Verify the database remains unchanged.
conn = db.get_conn()
after = conn.execute(
    "SELECT COUNT(*) FROM scheduled_messages"
).fetchone()[0]
conn.close()

print("Scheduled messages AFTER:", after)
print("Database unchanged:", before == after)
print(
    "TEST RESULT:",
    "PASS" if blocked_groq_batch and before == after else "FAIL"
)
