
import os

# Isolated test database only.
os.environ["NIVESHMITRA_DB"] = "niveshmitra_groq_primary_test.db"

import app as app_module
import db

flask_app = app_module.app
flask_app.config["TESTING"] = True

print("Gemini configured:", bool(os.environ.get("GEMINI_API_KEY")))
print("Groq configured:", app_module.groq_is_configured())

if not os.environ.get("GEMINI_API_KEY"):
    print("ERROR: Gemini key is not loaded. Cannot test Gemini-to-Groq fallback.")
    raise SystemExit(1)

if not app_module.groq_is_configured():
    print("ERROR: Groq backup is not configured.")
    raise SystemExit(1)

# Save the original Gemini function.
original_gemini_chat = app_module._gemini_chat

# Simulate a Gemini failure without changing the real API key or .env.
def simulated_gemini_failure(contents):
    raise RuntimeError("TEST ONLY: Simulated Gemini timeout.")

app_module._gemini_chat = simulated_gemini_failure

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
                        "content": (
                            "माझ्या clients पैकी पुढील 7 दिवसांत renewal "
                            "असलेल्या clients ची संख्या सांग."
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

        passed = (
            response.status_code == 200
            and result.get("mode") == "groq"
        )

        print(
            "FALLBACK TEST:",
            "PASS" if passed else "FAIL"
        )

finally:
    # Restore the original Gemini function.
    app_module._gemini_chat = original_gemini_chat
