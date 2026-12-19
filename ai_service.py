
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")
from openai import OpenAI


GROQ_BASE_URL = "https://api.groq.com/openai/v1"


def groq_is_configured():
    """Check whether the Groq API key is available."""
    return bool(os.environ.get("GROQ_API_KEY"))


def groq_chat(messages, tool_schemas):
    """Send a chat request to Groq using OpenAI-compatible API."""

    api_key = os.environ.get("GROQ_API_KEY")

    if not api_key:
        raise RuntimeError("GROQ_API_KEY is not configured.")

    client = OpenAI(
        api_key=api_key,
        base_url=GROQ_BASE_URL,
        timeout=30.0
    )

    tools = []

    for schema in tool_schemas:
        tools.append({
            "type": "function",
            "function": {
                "name": schema["name"],
                "description": schema.get("description", ""),
                "parameters": schema.get(
                    "input_schema",
                    {
                        "type": "object",
                        "properties": {}
                    }
                )
            }
        })

      
    request_args = {
        "model": os.environ.get(
            "GROQ_MODEL",
            "openai/gpt-oss-20b"
        ),
        "messages": messages,
        "max_completion_tokens": 1800,
        "temperature": 0.2
    }

    if tools:
        request_args["tools"] = tools
        request_args["tool_choice"] = "auto"

    response = client.chat.completions.create(**request_args)

    return response
