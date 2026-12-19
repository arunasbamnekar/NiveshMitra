
from pathlib import Path

path = Path(__file__).with_name("agent.py")
source = path.read_text(encoding="utf-8-sig")

start = source.index(
    "# ---------------- LLM mode (Anthropic Messages API, tool calling) ----------------"
)
end = source.index(
    "\ndef run_agent(", start
)

new_section = r'''
# ---------------- LLM mode (Gemini API, function calling) ----------------

def call_llm(contents):
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise RuntimeError("GEMINI_API_KEY is missing.")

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
        system_instruction=SYSTEM_PROMPT,
        tools=[types.Tool(function_declarations=declarations)],
        max_output_tokens=1500,
        temperature=0.2
    )

    try:
        return client.models.generate_content(
            model=GEMINI_MODEL,
            contents=contents,
            config=config
        )
    except Exception as exc:
        raise RuntimeError(f"Gemini API error: {str(exc)[:300]}") from exc


def run_llm(run, llm=call_llm):
    contents = [
        types.Content(
            role="user",
            parts=[types.Part.from_text(
                text=(
                    f"Today is {datetime.date.today().isoformat()}. "
                    f"Goal from the distributor: {run.goal}"
                )
            )]
        )
    ]

    first_text = True

    for _ in range(MAX_STEPS):
        response = llm(contents)

        if not getattr(response, "candidates", None):
            raise RuntimeError("Gemini returned no response candidates.")

        model_content = response.candidates[0].content
        if model_content is None:
            raise RuntimeError("Gemini returned an empty response.")

        contents.append(model_content)
        response_parts = model_content.parts or []
        function_responses = []
        function_called = False
        final_text = []

        for part in response_parts:
            if part.text:
                text_value = part.text.strip()
                if text_value:
                    run.emit(
                        "plan" if first_text else "thought",
                        text=text_value
                    )
                    first_text = False
                    final_text.append(text_value)

            function_call = part.function_call
            if function_call and function_call.name:
                function_called = True
                name = function_call.name
                args = dict(function_call.args or {})

                if name in TOOLS:
                    result = run.call_tool(name, args)
                else:
                    result = {"error": "Unknown tool"}

                function_responses.append(
                    types.Part.from_function_response(
                        name=name,
                        response={"result": result}
                    )
                )

        if not function_called:
            run.final = " ".join(final_text).strip()
            if not run.final:
                run.final = "The AI could not generate a final response."
            run.emit("final", text=run.final)
            return

        contents.append(
            types.Content(
                role="user",
                parts=function_responses
            )
        )

    run.final = "Stopped after the maximum number of steps."
    run.emit("final", text=run.final)
'''

updated = source[:start] + new_section + source[end:]

path.write_text(updated, encoding="utf-8")
print("Gemini section inserted successfully.")
print("run_agent() preserved:", "def run_agent(" in updated)
