
import os
from types import SimpleNamespace

os.environ["NIVESHMITRA_DB"] = "niveshmitra_groq_primary_test.db"

import app as app_module

flask_app = app_module.app
flask_app.config["TESTING"] = True

original_gemini_chat = app_module._gemini_chat
original_groq_chat = app_module.groq_chat
original_tool = app_module.TOOLS["schedule_message"]

groq_calls = []
tool_calls = []

# Simulate Gemini executing a non-replayable tool,
# then failing on the next Gemini request.
def simulated_gemini(contents):
    if not tool_calls:
        tool_calls.append("schedule_message")

        fake_call = SimpleNamespace(
            name="schedule_message",
            args={
                "client_id": 24,
                "message": "Test-only message"
            }
        )

        fake_part = SimpleNamespace(
            text=None,
            function_call=fake_call
        )

        fake_content = SimpleNamespace(parts=[fake_part])
        fake_candidate = SimpleNamespace(content=fake_content)

        return SimpleNamespace(candidates=[fake_candidate])

    raise RuntimeError("TEST ONLY: Gemini failed after tool execution.")

def fake_schedule(uid, client_id, message):
    return {
        "status": "pending_approval",
        "scheduled_id": 999999,
        "client_id": client_id
    }

def tracked_groq(messages, schemas):
    groq_calls.append(True)
    return original_groq_chat(messages, schemas)

app_module._gemini_chat = simulated_gemini
app_module.groq_chat = tracked_groq
app_module.TOOLS["schedule_message"] = fake_schedule

try:
    with flask_app.test_client() as client:
        login = client.post(
            "/api/login",
            json={
                "username": "groq_primary_test",
                "password": "TestOnly@123"
            }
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
                        "content": "Please schedule a test reminder."
                    }
                ]
            }
        )

        result = response.get_json() or {}

        print("Chat HTTP:", response.status_code)
        print("Response mode:", result.get("mode"))
        print("Actions:", result.get("actions"))
        print("Answer:", result.get("answer"))
        print("Simulated tool executions:", len(tool_calls))
        print("Groq calls after tool execution:", len(groq_calls))

        passed = (
            response.status_code == 200
            and result.get("mode") == "llm"
            and len(tool_calls) == 1
            and len(groq_calls) == 0
            and "not replayed" in result.get("answer", "").lower()
        )

        print("NO-REPLAY TEST:", "PASS" if passed else "FAIL")

finally:
    app_module._gemini_chat = original_gemini_chat
    app_module.groq_chat = original_groq_chat
    app_module.TOOLS["schedule_message"] = original_tool
