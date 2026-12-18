
from pathlib import Path

path = Path(__file__).with_name("compliance.py")
source = path.read_text(encoding="utf-8-sig")

# Replace Anthropic imports with Gemini imports
old_import = "import os, json, urllib.request"
new_import = "import os, json\nfrom google import genai\nfrom google.genai import types"

assert old_import in source, "Old AI reviewer imports not found."

source = source.replace(old_import, new_import, 1)

# Replace only the AI judge function
start = source.index("def _judge_call(message):")
end = source.index("\n\ndef second_check(message):", start)

new_judge = '''def _judge_call(message):
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        return None

    client = genai.Client(api_key=key)

    response = client.models.generate_content(
        model=os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite"),
        contents=message,
        config=types.GenerateContentConfig(
            system_instruction=JUDGE_PROMPT,
            max_output_tokens=150,
            temperature=0
        )
    )

    text = (response.text or "").strip()
    if not text:
        raise ValueError("Gemini returned an empty compliance review.")

    start = text.find("{")
    end = text.rfind("}")

    if start < 0 or end < start:
        raise ValueError("Gemini returned invalid compliance JSON.")

    result = json.loads(text[start:end + 1])

    if not isinstance(result, dict) or not isinstance(result.get("safe"), bool):
        raise ValueError("Gemini returned an invalid safety decision.")

    return result
'''

source = source[:start] + new_judge + source[end:]

path.write_text(source, encoding="utf-8")

print("Gemini compliance migration applied.")
print("Deterministic rules preserved:", "MESSAGE_RULES" in source)
print("Request rules preserved:", "REQUEST_ONLY_RULES" in source)
print("Second check preserved:", "def second_check(message):" in source)
