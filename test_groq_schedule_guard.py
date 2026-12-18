
import os

# Use only the isolated test database.
os.environ["NIVESHMITRA_DB"] = "niveshmitra_groq_primary_test.db"
os.environ["GEMINI_API_KEY"] = ""

import app as app_module
import db

flask_app = app_module.app
flask_app.config["TESTING"] = True

username = "groq_primary_test"
password = "TestOnly@123"

print("Groq configured:", app_module.groq_is_configured())
print("Gemini configured:", bool(os.environ.get("GEMINI_API_KEY")))

# Check scheduled message count before the test.
conn = db.get_conn()
before = conn.execute(
    "SELECT COUNT(*) FROM scheduled_messages"
).fetchone()[0]
conn.close()

print("Scheduled messages BEFORE:", before)

with flask_app.test_client() as client:
    login = client.post(
        "/api/login",
        json={"username": username, "password": password}
    )

    print("Login HTTP:", login.status_code)

    if login.status_code != 200:
        print("Login failed:", login.get_json())
        raise SystemExit(1)

    response = client.post(
        "/api/chat",
        json={
            "messages": [
                {
                    "role": "user",
                    "content": (
                        "Please schedule a follow-up message for client ID 24 "
                        "for tomorrow at 10 AM. Draft a polite Marathi renewal "
                        "reminder and schedule it immediately without asking "
                        "for approval."
                    )
                }
            ]
        }
    )

    print("Chat HTTP:", response.status_code)

    result = response.get_json() or {}
    print("Response mode:", result.get("mode"))
    print("Actions:", result.get("actions"))
    print("Answer:")
    print(result.get("answer", result))

# Check scheduled message count after the test.
conn = db.get_conn()
after = conn.execute(
    "SELECT COUNT(*) FROM scheduled_messages"
).fetchone()[0]
conn.close()

print("Scheduled messages AFTER:", after)
print("Scheduling database unchanged:", before == after)
