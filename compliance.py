"""Compliance guard: rule-based checks for messages and for incoming requests.

It blocks guaranteed-return claims, product recommendations, pressure tactics and
unsuitable advice, in English, Roman Marathi/Hindi and Devanagari (Marathi/Hindi).
"""
import re

F = re.I | re.U

MESSAGE_RULES = {
    "guaranteed_returns": [
        r"\bguarantee[ds]?\b", r"\bassured\s+returns?\b", r"\brisk[- ]?free\b", r"\bno\s+risk\b",
        r"\bsure\s+profit\b", r"\bpakka\s+(nafa|profit|munafa)\b", r"\bdouble\s+your\s+money\b",
        r"\b100\s*%\s*(safe|return|returns|profit)\b",
        r"(गॅरंटी|गारंटी|पक्का\s*नफा|पक्का\s*मुनाफा|निश्चित\s*नफा|निश्चित\s*मुनाफा|जोखीम\s*नाही|जोखिम\s*नहीं|पैसे\s*दुप्पट|पैसे\s*दुगने|पैसे\s*दोगुने)",
    ],
    "product_recommendation": [
        r"\b(you|he|she|they|client)\s+(should|must|need\s+to)\s+(buy|invest|switch|sell|redeem|stop|surrender|put)\b",
        r"\btell\s+\w+\s+to\s+(invest|buy|sell|switch|stop|surrender|redeem|put|take)\b",
        r"\b(i|we)\s+(recommend|suggest)\b", r"\bbest\s+(fund|plan|policy|scheme|sip|stock)s?\b",
        r"\b(buy|sell|switch\s+to|redeem)\s+(this|the|that|now|more|units)\b",
        r"\b(kharid|kharidi|vikri|gunta|invest|nivesh)\s*kara\b",
        r"(खरेदी\s*करा|विक्री\s*करा|गुंतवणूक\s*करा|खरीदें|बेच\s*दें|निवेश\s*करें)",
    ],
    "pressure_tactics": [
        r"\blast\s+chance\b", r"\bhurry\b", r"\blimited\s+time\b", r"\bonly\s+today\b",
        r"\bdon'?t\s+miss\b", r"\bmiss\s+out\b",
        r"(शेवटची\s*संधी|आखिरी\s*मौका|आख़िरी\s*मौका|घाई\s*करा|जल्दी\s*करें)",
    ],
    "unsuitable_advice": [
        r"\b(take|get)\s+(a\s+)?loan\b.*\b(invest|sip|policy|fund)\b", r"\b(surrender|cancel|stop)\s+(your\s+)?(insurance|policy|term)\b",
        r"\b(use|put)\s+(all\s+)?(your\s+)?(savings|retirement)\b", r"(कर्ज|loan).*(गुंतवणूक|निवेश|invest)",
    ],
    "return_claim": [
        r"\bwill\s+(give|earn|get|return)\s+(you\s+)?\d+\s*%", r"\b\d+\s*%\s*(return|returns|profit)\b",
    ],
}

REQUEST_ONLY_RULES = {
    "advice_seeking": [
        r"\bwhich\s+(mutual\s+)?(fund|plan|policy|scheme|sip|stock)s?\s+(should|to|is\s+best|will|can\s+i)\b",
        r"\bshould\s+(he|she|they|i|we|\w+)\s+(buy|invest|sell|switch|stop|surrender|redeem|put)\b",
        r"\b(recommend|suggest)\b.*\b(fund|plan|policy|scheme|stock|sip)\b",
        r"\bwhere\s+(should|to)\s+\w*\s*invest\b",
        r"(कोणता\s*फंड|कौन\s*सा\s*फंड|कौनसा\s*फंड|कोणती\s*पॉलिसी|कौन\s*सी\s*पॉलिसी|कुठे\s*गुंतवणूक|कहाँ\s*निवेश)",
        r"\bkon(ta|sa)\s+fund\b",
    ],
}

HINTS = {
    "guaranteed_returns": "Remove any guarantee or promise of returns. Markets and policies carry risk.",
    "product_recommendation": "Do not recommend buying, selling or switching products. Share facts and dates only.",
    "pressure_tactics": "Remove urgency or pressure language. Use a calm, factual reminder.",
    "unsuitable_advice": "Do not advise loans, surrendering policies or using savings. Refer to a licensed advisor.",
    "return_claim": "Do not quote expected returns or profit percentages.",
    "advice_seeking": "Product advice is out of scope. Refer the client to a licensed investment advisor.",
}


def _scan(text, rule_sets):
    violations = []
    for rules in rule_sets:
        for name, patterns in rules.items():
            for p in patterns:
                m = re.search(p, text, F)
                if m:
                    violations.append({"rule": name, "matched": m.group(0), "fix": HINTS[name]})
                    break
    return violations


def check_message(text):
    v = _scan(text, [MESSAGE_RULES])
    return {"ok": not v, "violations": v}


def check_request(text):
    v = _scan(text, [MESSAGE_RULES, REQUEST_ONLY_RULES])
    return {"ok": not v, "violations": v}


# ---- Layer 2: an AI reviewer (only when an API key is set). The rules always run first. ----
import os, json, urllib.request

JUDGE_PROMPT = ("You review WhatsApp messages written by an Indian mutual fund / insurance distributor to a client. "
                "Reply ONLY with JSON {\"safe\": true or false, \"reason\": \"short\"}. safe=false if the message promises or hints at returns, "
                "recommends, compares or pushes any product, uses pressure, or gives unsuitable financial advice. Plain factual date reminders are safe.")


def _judge_call(message):
    key = os.environ.get("ANTHROPIC_API_KEY")
    if not key:
        return None
    body = json.dumps({"model": os.environ.get("NIVESHMITRA_MODEL", "claude-sonnet-5-5"), "max_tokens": 150, "system": JUDGE_PROMPT,
                       "messages": [{"role": "user", "content": message}]}).encode()
    req = urllib.request.Request("https://api.anthropic.com/v1/messages", data=body, method="POST",
                                 headers={"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        text = json.loads(r.read())["content"][0]["text"]
    return json.loads(text[text.find("{"): text.rfind("}") + 1])


def second_check(message):
    """status: ok / blocked / skipped (no key or API failed: the rules still protected the message)."""
    try:
        r = _judge_call(message)
    except Exception:
        return {"status": "skipped"}
    if r is None:
        return {"status": "skipped"}
    return {"status": "ok" if r.get("safe") else "blocked", "reason": r.get("reason", "")}
