
import os

# Isolate this test from the production database and Gemini primary.
os.environ["NIVESHMITRA_DB"] = "niveshmitra_groq_primary_test.db"
os.environ["GEMINI_API_KEY"] = ""

import app as app_module

flask_app = app_module.app
flask_app.config["TESTING"] = True

print("Gemini configured:", bool(os.environ.get("GEMINI_API_KEY")))
print("Groq configured:", app_module.groq_is_configured())

with flask_app.test_client() as client:
    # Login using the isolated test account.
    login_response = client.post(
        "/api/login",
        json={
            "username": "groq_primary_test",
            "password": "TestOnly@123"
        }
    )

    print("Login HTTP:", login_response.status_code)

    if login_response.status_code != 200:
        print("Login failed:", login_response.get_json())
        raise SystemExit(1)

    # Ask for all clients and consent-pending counts.
    chat_response = client.post(
        "/api/chat",
        json={
            "messages": [
                {
                    "role": "user",
                    "content": (
                        "मराठीत माझ्या सर्व clients चे renewal urgency नुसार "
                        "ranking कर. एकूण किती clients आहेत, किती consent असलेले "
                        "आहेत आणि किती consent pending आहेत ते सांग. "
                        "Consent pending असलेल्या सर्व clients ची नावे वेगळी दाखव. "
                        "त्यांना contact करण्यास सांगू नकोस."
                    )
                }
            ]
        }
    )

    print("Chat HTTP:", chat_response.status_code)

    result = chat_response.get_json() or {}
    print("Response mode:", result.get("mode"))
    print("Actions:", result.get("actions"))
    print("Answer:")
    print(result.get("answer", result))
