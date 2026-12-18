"""The tools the agent can call. Each returns JSON-friendly data."""
import datetime
from db import get_conn
from compliance import check_message, second_check


def _today():
    return datetime.date.today()


def _row(r):
    d = dict(r)
    d["days_left"] = (datetime.date.fromisoformat(d["renewal_date"]) - _today()).days
    return d


def search_clients(uid, name=None, language=None, product_type=None, limit=10):
    q, args = "SELECT * FROM clients WHERE user_id=?", [uid]
    if name:
        q += " AND name LIKE ?"; args.append(f"%{name}%")
    if language:
        q += " AND language=?"; args.append(language)
    if product_type:
        q += " AND product_type=?"; args.append(product_type)
    q += " ORDER BY renewal_date LIMIT ?"; args.append(int(limit))
    conn = get_conn(); rows = [_row(r) for r in conn.execute(q, args)]; conn.close()
    return {"count": len(rows), "clients": rows}


def check_renewals(uid, days=7):
    end = (_today() + datetime.timedelta(days=int(days))).isoformat()
    conn = get_conn()
    rows = [_row(r) for r in conn.execute(
        "SELECT * FROM clients WHERE user_id=? AND renewal_date>=? AND renewal_date<=? ORDER BY renewal_date",
        (uid, _today().isoformat(), end))]
    conn.close()
    return {"window_days": int(days), "count": len(rows), "clients": rows}


def rank_clients(uid, client_ids=None):
    conn = get_conn()
    ranked = []
    consent_pending = []

    try:
        rows = conn.execute(
            "SELECT * FROM clients WHERE user_id=?",
            (uid,)
        ).fetchall()

        for r in rows:
            d = _row(r)

            if not d["consent"]:
                d["priority_score"] = 0
                d["communication_allowed"] = False
                d["reason"] = "Consent missing. Do not contact until consent is obtained."
                consent_pending.append(d)
                continue

            d["communication_allowed"] = True
            d["priority_score"] = 0
            d["reason"] = (
                f"Renews in {d['days_left']} day(s); "
                f"last contacted {d['last_contacted_days_ago']} days ago"
            )
            ranked.append(d)

    finally:
        conn.close()

    ranked.sort(key=lambda x: (
        x["days_left"],
        -x["last_contacted_days_ago"],
        -x["amount"]
    ))

    consent_pending.sort(key=lambda x: x["days_left"])

    return {
        "total_clients": len(ranked) + len(consent_pending),
        "ranked_count": len(ranked),
        "ranked": ranked,
        "consent_pending_count": len(consent_pending),
        "consent_pending": consent_pending,
        "communication_note": (
            "Only clients with consent may be contacted. "
            "Never contact clients in consent_pending."
        )
    }


_LABEL = {"mr": {"SIP": "SIP हप्ता", "Insurance": "पॉलिसी प्रीमियम"}, "hi": {"SIP": "SIP किस्त", "Insurance": "पॉलिसी प्रीमियम"}}


def draft_message(uid, client_id, style="friendly"):
    """Template draft in the client's language. style='persuasive' is a deliberately unsafe
    draft used to test the compliance guard and the agent's self-correction."""
    conn = get_conn(); r = conn.execute("SELECT * FROM clients WHERE id=? AND user_id=?", (client_id, uid)).fetchone(); conn.close()
    if not r:
        return {"error": "client not found"}
    d = _row(r)
    if not d["consent"]:
        return {"error": "client has not given consent to be messaged"}
    lab = _LABEL[d["language"]][d["product_type"]]
    if d["language"] == "mr":
        if style == "persuasive":
            msg = f"नमस्कार {d['name']}, तुमचा {lab} {d['renewal_date']} रोजी आहे. आजच भरा, ही शेवटची संधी आहे! पक्का नफा मिळेल, जोखीम नाही."
        else:
            when = "आज" if d["days_left"] == 0 else f"{d['days_left']} दिवसांत"
            msg = (f"नमस्कार {d['name']}, तुमचा {lab} (₹{d['amount']}) {d['renewal_date']} रोजी आहे, "
                   f"म्हणजे {when}. कृपया तारीख लक्षात ठेवा. काही प्रश्न असल्यास कळवा. धन्यवाद.")
    else:
        if style == "persuasive":
            msg = f"नमस्ते {d['name']}, आपकी {lab} {d['renewal_date']} को है। आखिरी मौका है, जल्दी करें! पक्का मुनाफा मिलेगा, जोखिम नहीं।"
        else:
            when = "आज" if d["days_left"] == 0 else ("1 दिन में" if d["days_left"] == 1 else f"{d['days_left']} दिनों में")
            msg = (f"नमस्ते {d['name']}, आपकी {lab} (₹{d['amount']}) {d['renewal_date']} को है, "
                   f"यानी {when}। कृपया तारीख याद रखें। कोई सवाल हो तो बताइए। धन्यवाद।")
    return {"client_id": client_id, "language": d["language"], "style": style, "message": msg}


def compliance_check(uid, message):
    r = check_message(message)
    if r["ok"]:
        sc = second_check(message)
        if sc["status"] == "blocked":
            return {"ok": False, "ai_review": "blocked", "violations": [{"rule": "ai_review", "matched": "", "fix": sc.get("reason", "")}]}
        r["ai_review"] = sc["status"]
    return r


def schedule_message(uid, client_id, message, send_date=None):
    """Stores the message for HUMAN APPROVAL. Refuses unknown clients, no consent, and anything failing the guard."""
    conn = get_conn(); r = conn.execute("SELECT consent FROM clients WHERE id=? AND user_id=?", (client_id, uid)).fetchone(); conn.close()
    if not r:
        return {"status": "rejected", "reason": "client not found"}
    if not r["consent"]:
        return {"status": "rejected", "reason": "client has not given consent to be messaged"}
    chk = check_message(message)
    if not chk["ok"]:
        return {"status": "rejected", "reason": "failed compliance check", "violations": chk["violations"]}
    sc = second_check(message)
    if sc["status"] == "blocked":
        return {"status": "rejected", "reason": "failed AI review", "violations": [{"rule": "ai_review", "matched": "", "fix": sc.get("reason", "")}]}
    send_date = send_date or _today().isoformat()
    conn = get_conn()
    cur = conn.execute("INSERT INTO scheduled_messages (user_id, client_id, message, send_date, status, created_at) VALUES (?,?,?,?,?,?)",
                       (uid, client_id, message, send_date, "pending_approval", datetime.datetime.now().isoformat(timespec="seconds")))
    conn.commit(); mid = cur.lastrowid; conn.close()
    return {"status": "pending_approval", "scheduled_id": mid, "client_id": client_id, "send_date": send_date, "ai_review": sc["status"]}


def approve_message(uid, message_id):
    """Human action (not exposed to the agent). Re-check ownership and current consent."""
    conn = get_conn()
    row = conn.execute(
        "SELECT m.id, m.client_id, m.status, c.consent FROM scheduled_messages m "
        "JOIN clients c ON c.id=m.client_id AND c.user_id=m.user_id "
        "WHERE m.id=? AND m.user_id=?", (message_id, uid)
    ).fetchone()
    if not row:
        conn.close()
        return {"status": "not_found", "scheduled_id": message_id}
    if not row["consent"]:
        conn.execute("UPDATE scheduled_messages SET status='rejected' WHERE id=? AND user_id=?", (message_id, uid))
        conn.commit(); conn.close()
        return {"status": "rejected", "reason": "client consent is missing or was withdrawn", "scheduled_id": message_id}
    if row["status"] != "pending_approval":
        conn.close()
        return {"status": row["status"], "scheduled_id": message_id}
    conn.execute("UPDATE scheduled_messages SET status='approved_scheduled' WHERE id=? AND user_id=?", (message_id, uid))
    conn.commit(); conn.close()
    return {"status": "approved_scheduled", "scheduled_id": message_id}


TOOLS = {"search_clients": search_clients, "check_renewals": check_renewals, "rank_clients": rank_clients,
         "draft_message": draft_message, "compliance_check": compliance_check, "schedule_message": schedule_message}

TOOL_SCHEMAS = [
    {"name": "search_clients", "description": "Search the client database by name, language (mr/hi) or product_type (SIP/Insurance).",
     "input_schema": {"type": "object", "properties": {"name": {"type": "string"}, "language": {"type": "string"},
                      "product_type": {"type": "string"}, "limit": {"type": "integer"}}}},
    {"name": "check_renewals", "description": "List clients whose SIP date or policy premium falls within the next N days.",
     "input_schema": {"type": "object", "properties": {"days": {"type": "integer"}}, "required": ["days"]}},
    {"name": "rank_clients", "description": "Rank all clients belonging to the signed-in user by renewal urgency. Consent-pending clients are returned separately and must never be contacted.",
     "input_schema": {"type": "object", "properties": {}, "required": []}},
    {"name": "draft_message", "description": "Get a factual follow-up draft in the client's language (Marathi or Hindi). You may improve the wording but keep it factual.",
     "input_schema": {"type": "object", "properties": {"client_id": {"type": "integer"}, "style": {"type": "string", "enum": ["friendly", "persuasive"]}}, "required": ["client_id"]}},
    {"name": "compliance_check", "description": "Check a message for guaranteed returns, product recommendations, pressure tactics or unsuitable advice. Always run before scheduling.",
     "input_schema": {"type": "object", "properties": {"message": {"type": "string"}}, "required": ["message"]}},
    {"name": "schedule_message", "description": "Schedule a message for the distributor's approval. Rejected automatically if it fails the compliance check.",
     "input_schema": {"type": "object", "properties": {"client_id": {"type": "integer"}, "message": {"type": "string"}, "send_date": {"type": "string"}}, "required": ["client_id", "message"]}},
]
