
from pathlib import Path

path = Path(__file__).with_name("app.py")
source = path.read_text(encoding="utf-8-sig")

# Add Gemini SDK imports
if "from google import genai" not in source:
    source = source.replace(
        "from agent import run_agent",
        "from agent import run_agent\nfrom google import genai\nfrom google.genai import types",
        1
    )

# Update mode endpoint
old_mode = '''@app.get("/api/mode")
def mode():
    return jsonify(mode="llm" if os.environ.get("ANTHROPIC_API_KEY") else "llm_unconfigured")'''

new_mode = '''@app.get("/api/mode")
def mode():
    return jsonify(mode="llm" if os.environ.get("GEMINI_API_KEY") else "llm_unconfigured")'''

assert old_mode in source, "Mode endpoint not found."
source = source.replace(old_mode, new_mode, 1)

start = source.index("def _anthropic_chat(messages):")
end = source.index("# ---------- accounts ----------", start)

new_chat = r'''
def _gemini_chat(contents):
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise RuntimeError("GEMINI_API_KEY is not configured.")

    client = genai.Client(api_key=key)

    declarations = [
        types.FunctionDeclaration(
            name=s["name"],
            description=s.get("description", ""),
            parameters=s.get("input_schema", {
                "type": "object",
                "properties": {}
            })
        )
        for s in TOOL_SCHEMAS
    ]

    config = types.GenerateContentConfig(
        system_instruction=CHAT_SYSTEM,
        tools=[types.Tool(function_declarations=declarations)],
        max_output_tokens=1800,
        temperature=0.2
    )

    return client.models.generate_content(
        model=os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite"),
        contents=contents,
        config=config
    )


@app.post("/api/chat")
@auth
def chat_api():
    data = request.get_json(silent=True) or {}
    history = data.get("messages") or []

    if not isinstance(history, list) or not history:
        return jsonify(error="Please enter a message."), 400

    clean = []
    for item in history[-16:]:
        if not isinstance(item, dict) or item.get("role") not in ("user", "assistant"):
            continue
        content = item.get("content")
        if isinstance(content, str) and content.strip():
            clean.append({
                "role": item["role"],
                "content": content[:5000]
            })

    if not clean or clean[-1]["role"] != "user":
        return jsonify(error="The latest message must be from the user."), 400

    if not os.environ.get("GEMINI_API_KEY"):
        return jsonify(
            error="LLM is not configured. Add GEMINI_API_KEY to .env and restart NiveshMitra."
        ), 503

    contents = [
        types.Content(
            role="model" if item["role"] == "assistant" else "user",
            parts=[types.Part.from_text(text=item["content"])]
        )
        for item in clean
    ]

    actions = []

    try:
        for _ in range(6):
            response = _gemini_chat(contents)

            if not getattr(response, "candidates", None):
                raise RuntimeError("Gemini returned no response candidates.")

            model_content = response.candidates[0].content
            if model_content is None:
                raise RuntimeError("Gemini returned an empty response.")

            contents.append(model_content)

            function_responses = []
            answer_parts = []
            function_called = False

            for part in model_content.parts or []:
                if part.text and part.text.strip():
                    answer_parts.append(part.text.strip())

                call = part.function_call
                if not call or not call.name:
                    continue

                function_called = True
                name = call.name
                args = dict(call.args or {})

                if name not in TOOLS:
                    result = {"error": "This tool is not available."}
                else:
                    try:
                        # Always use the authenticated account, never a model-supplied UID.
                        result = TOOLS[name](
                            U(),
                            **{k: v for k, v in args.items() if k != "uid"}
                        )
                    except Exception as exc:
                        result = {"error": str(exc)[:250]}

                    actions.append({
                        "tool": name,
                        "status": result.get("status", "completed"),
                        "count": result.get("count")
                    })

                function_responses.append(
                    types.Part.from_function_response(
                        name=name,
                        response={"result": result}
                    )
                )

            if not function_called:
                answer = "\n".join(answer_parts).strip()
                return jsonify(
                    answer=answer or "I couldn't prepare a text response. Please try again.",
                    actions=actions,
                    mode="llm"
                )

            contents.append(
                types.Content(
                    role="user",
                    parts=function_responses
                )
            )

        return jsonify(
            answer="I reached the action limit for this turn. Please split the task into smaller steps.",
            actions=actions,
            mode="llm"
        )

    except Exception as exc:
        app.logger.exception("NiveshMitra Gemini chat failure")
        return jsonify(error=str(exc)[:500]), 502


'''

source = source[:start] + new_chat + source[end:]

path.write_text(source, encoding="utf-8")
print("Gemini migration applied to app.py")
print("Authentication preserved:", "@auth" in new_chat)
print("Authenticated tool scope preserved:", "TOOLS[name](" in new_chat)
print("Accounts section preserved:", "# ---------- accounts ----------" in source)
# SAVE_TEST_123