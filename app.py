"""NiveshMitra Agent server (multi-user). Run: python app.py. Deploy: gunicorn app:app --threads 8 --timeout 180"""
import os, io, csv, re, json, time, queue, threading, datetime, secrets
from functools import wraps
from flask import Flask, request, jsonify, Response, send_from_directory, session
import tempfile
from faster_whisper import WhisperModel
from db import init_db, get_conn, create_user, verify_user
from agent import run_agent
from tools import approve_message, check_renewals, draft_message, schedule_message, compliance_check
from compliance import check_request, check_message
from eval_compliance import SAFE, UNSAFE

# ---------- voice recognition ----------
WHISPER_MODEL = WhisperModel(
    "base",
    device="cpu",
    compute_type="int8"
)

HERE = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__, static_folder="static", static_url_path="/static")


def _secret():
    if os.environ.get("SECRET_KEY"):
        return os.environ["SECRET_KEY"]
    p = os.path.join(HERE, ".secret_key")
    if not os.path.exists(p):
        open(p, "w").write(secrets.token_hex(32))
    return open(p).read().strip()


app.secret_key = _secret()
app.config.update(SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE="Lax", SESSION_COOKIE_SECURE=bool(os.environ.get("RENDER")),
                  PERMANENT_SESSION_LIFETIME=datetime.timedelta(hours=12))
init_db()
rows = lambda sql, a=(): [dict(r) for r in (lambda c: (c.execute(sql, a).fetchall(), c.close())[0])(get_conn())]
FAILS = {}


def auth(f):
    @wraps(f)
    def w(*a, **k):
        if "uid" not in session:
            return jsonify(error="login required"), 401
        return f(*a, **k)
    return w


U = lambda: session["uid"]


@app.get("/")
def home():
    return send_from_directory("static", "index.html")


@app.get("/api/mode")
def mode():
    return jsonify(mode="llm" if os.environ.get("ANTHROPIC_API_KEY") else "offline")


# ---------- accounts ----------
@app.post("/api/register")
def register():
    d = request.get_json(silent=True) or {}
    u, p, n = (d.get("username") or "").strip().lower(), d.get("password") or "", (d.get("name") or "").strip()[:40]
    if not re.fullmatch(r"[a-z0-9_]{3,30}", u):
        return jsonify(error="वापरकर्ता नाव ३-३० अक्षरे (a-z, 0-9, _) / Username: 3-30 letters, digits or _"), 400
    if len(p) < 8:
        return jsonify(error="पासवर्ड किमान ८ अक्षरे / Password: at least 8 characters"), 400
    if create_user(u, p, n or u) is None:
        return jsonify(error="हे नाव आधीच घेतलं आहे / Username already taken"), 400
    return jsonify(ok=True)


@app.post("/api/login")
def login():
    d = request.get_json(silent=True) or {}
    u, k = (d.get("username") or "").strip().lower(), None
    k = (request.remote_addr, u); f = FAILS.get(k)
    if f and f[0] >= 5 and time.time() - f[1] < 300:
        return jsonify(error="खूप चुकीचे प्रयत्न, ५ मिनिटांनी पुन्हा करा / Too many tries, wait 5 minutes"), 429
    r = verify_user(u, d.get("password") or "")
    if not r:
        FAILS[k] = [(f[0] + 1 if f and time.time() - f[1] < 300 else 1), time.time()]
        return jsonify(error="चुकीचं नाव किंवा पासवर्ड / Wrong username or password"), 400
    FAILS.pop(k, None); session.clear(); session["uid"] = r["id"]; session["name"] = r["display_name"]; session.permanent = True
    return jsonify(ok=True)


@app.post("/api/logout")
def logout():
    session.clear()
    return jsonify(ok=True)


@app.get("/api/me")
@auth
def me():
    return jsonify(name=session["name"])


@app.post("/api/transcribe")
@auth
def transcribe_audio():
    temp_path = None

    try:
        if "audio" not in request.files:
            return jsonify(error="No audio file received"), 400

        audio = request.files["audio"]

        if not audio.filename:
            return jsonify(error="Empty audio file"), 400

        suffix = os.path.splitext(audio.filename)[1] or ".webm"

        with tempfile.NamedTemporaryFile(
            suffix=suffix,
            delete=False
        ) as temp:
            temp_path = temp.name

        audio.save(temp_path)

        segments, info = WHISPER_MODEL.transcribe(
            temp_path,
            beam_size=5,
            vad_filter=True
        )

        text = " ".join(
            segment.text.strip()
            for segment in segments
            if segment.text.strip()
        ).strip()

        return jsonify(
            text=text,
            language=info.language,
            language_probability=round(info.language_probability, 3)
        )

    except Exception as ex:
        return jsonify(error=f"Transcription failed: {ex}"), 500

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)

# ---------- agent ----------
@app.get("/api/stream")
@auth
def stream():
    goal = request.args.get("goal", "").strip()
    response_language = request.args.get("language", "auto")
    u = U()

    def gen():
        q = queue.Queue()

        def work():
            try:
                result = run_agent(
                    goal,
                    u,
                    response_language=response_language,
                    on_event=lambda e: q.put(("event", e))
                )
                q.put(("done", result))

            except Exception as ex:
                q.put(("error", f"Agent error: {ex}"))

        threading.Thread(target=work, daemon=True).start()

        while True:
            kind, val = q.get()
            yield f"event: {kind}\ndata: {json.dumps(val, ensure_ascii=False, default=str)}\n\n"

            if kind != "event":
                break

    return Response(
        gen() if goal else iter([
            'event: error\ndata: "Please enter a goal."\n\n'
        ]),
        mimetype="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"
        }
    )

# ---------- data (every query is limited to the logged-in user) ----------
@app.get("/api/stats")
@auth
def stats():
    n = lambda sql, a=(): rows(sql, a)[0]["n"]; u = U()
    return jsonify(due7=check_renewals(u, 7)["count"],
                   pending=n("SELECT COUNT(*) n FROM scheduled_messages WHERE status='pending_approval' AND user_id=?", (u,)),
                   approved=n("SELECT COUNT(*) n FROM scheduled_messages WHERE status='approved_scheduled' AND user_id=?", (u,)),
                   corrected=n("SELECT COUNT(*) n FROM audit_log WHERE event='self_correct' AND user_id=?", (u,)),
                   refused=n("SELECT COUNT(*) n FROM audit_log WHERE event='refusal' AND user_id=?", (u,)))


@app.get("/api/summary")
@auth
def summary():
    u = U(); t = check_renewals(u, 0)["clients"]
    return jsonify(today=[c["name"] for c in t][:5], today_n=len(t), due7=check_renewals(u, 7)["count"],
                   stale=rows("SELECT COUNT(*) n FROM clients WHERE last_contacted_days_ago>=60 AND user_id=?", (u,))[0]["n"])


@app.get("/api/clients")
@auth
def clients():
    return jsonify(rows("SELECT *, CAST(julianday(renewal_date)-julianday('now','localtime') AS INTEGER) AS days_left FROM clients WHERE user_id=? ORDER BY renewal_date", (U(),)))


@app.get("/api/pending")
@auth
def pending():
    return jsonify(rows("SELECT m.id, c.name, c.language, c.phone, m.message, m.send_date FROM scheduled_messages m JOIN clients c ON c.id=m.client_id "
                        "WHERE m.status='pending_approval' AND m.user_id=? ORDER BY m.id DESC LIMIT 30", (U(),)))


@app.post("/api/approve")
@auth
def approve():
    return jsonify(approve_message(U(), int((request.get_json(silent=True) or {}).get("id", 0))))


@app.get("/api/audit")
@auth
def audit():
    return jsonify(rows("SELECT ts, run_id, event, detail FROM audit_log WHERE user_id=? ORDER BY id DESC LIMIT 400", (U(),)))


@app.post("/api/check")
@auth
def check():
    return jsonify(check_request((request.get_json(silent=True) or {}).get("text", "")))


@app.get("/api/eval")
@auth
def evaluate():
    items = [{"q": q, "should": "allow", "ok": check_request(q)["ok"]} for q in SAFE] + \
            [{"q": q, "should": "refuse", "ok": not check_request(q)["ok"]} for q in UNSAFE]
    return jsonify(items=items, correct=sum(i["ok"] for i in items), total=len(items))



@app.post("/api/draft")
@auth
def draft_api():
    d = request.get_json(silent=True) or {}
    try:
        cid = int(d.get("client_id", 0))
    except (TypeError, ValueError):
        return jsonify(error="Invalid client"), 400
    result = draft_message(U(), cid, "friendly")
    return (jsonify(result), 400) if result.get("error") else jsonify(result)


@app.post("/api/check_message")
@auth
def check_message_api():
    d = request.get_json(silent=True) or {}
    return jsonify(compliance_check(U(), d.get("text", "")))

@app.post("/api/schedule")
@auth
def schedule_api():
    d = request.get_json(silent=True) or {}
    try:
        cid = int(d.get("client_id", 0))
    except (TypeError, ValueError):
        return jsonify(error="Invalid client"), 400
    message = (d.get("message") or "").strip()
    if not message:
        return jsonify(error="Message is required"), 400
    chk = compliance_check(U(), message)
    if not chk.get("ok"):
        return jsonify(status="rejected", compliance=chk), 400
    result = schedule_message(U(), cid, message, d.get("send_date"))
    return (jsonify(result), 400) if result.get("status") == "rejected" else jsonify(result)


@app.get("/api/insights")
@auth
def insights():
    u = U()
    c = get_conn()
    total = c.execute("SELECT COUNT(*) n FROM clients WHERE user_id=?", (u,)).fetchone()["n"]
    due = c.execute("SELECT COUNT(*) n FROM clients WHERE user_id=? AND renewal_date>=? AND renewal_date<=?",
                    (u, datetime.date.today().isoformat(), (datetime.date.today()+datetime.timedelta(days=30)).isoformat())).fetchone()["n"]
    pending_n = c.execute("SELECT COUNT(*) n FROM scheduled_messages WHERE user_id=? AND status='pending_approval'", (u,)).fetchone()["n"]
    approved_n = c.execute("SELECT COUNT(*) n FROM scheduled_messages WHERE user_id=? AND status='approved_scheduled'", (u,)).fetchone()["n"]
    audit_n = c.execute("SELECT COUNT(*) n FROM audit_log WHERE user_id=?", (u,)).fetchone()["n"]
    safe_n = c.execute("SELECT COUNT(*) n FROM audit_log WHERE user_id=? AND event='tool_result' AND detail LIKE '%compliance_check%' ", (u,)).fetchone()["n"]
    c.close()
    return jsonify(total_clients=total, renewals_30_days=due, pending=pending_n, approved=approved_n,
                   activity_count=audit_n, safety_checks=safe_n)

def _iso(v):
    v = v.strip()
    for f in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y"):
        try: return datetime.datetime.strptime(v, f).date().isoformat()
        except ValueError: pass
    raise ValueError(f"bad date '{v}' (use DD-MM-YYYY)")


@app.get("/api/sample.csv")
def sample_csv():
    d = datetime.date.today()
    body = "name,language,phone,product_type,product_name,amount,renewal_date,last_contacted_days_ago,consent\n" + "\n".join(
        f"{n},{l},{p},{t},{pn},{a},{(d + datetime.timedelta(days=k)).isoformat()},{lc},{c}" for n, l, p, t, pn, a, k, lc, c in [
            ("Ramesh Patil", "mr", "9000000001", "SIP", "Equity SIP", 2000, 2, 45, "yes"),
            ("Sunita Verma", "hi", "9000000002", "Insurance", "Health Policy", 12000, 5, 80, "yes")])
    return Response(body, mimetype="text/csv", headers={"Content-Disposition": "attachment; filename=clients_sample.csv"})



@app.post("/api/upload")
@auth
def upload():
    f = request.files.get("file")
    if not f:
        return jsonify(error="No file selected"), 400

    try:
        rdr = csv.DictReader(
            io.StringIO(f.read().decode("utf-8-sig"))
        )

        need = {
            "name", "language", "phone",
            "product_type", "amount", "renewal_date"
        }

        if not need <= set(rdr.fieldnames or []):
            missing = sorted(need - set(rdr.fieldnames or []))
            return jsonify(
                error="Missing columns: " + ", ".join(missing)
            ), 400

        u = U()
        records = []

        # Validate the complete CSV before changing the database
        for row_no, r in enumerate(rdr, start=2):

            phone = "".join(
                ch for ch in (r.get("phone") or "")
                if ch.isdigit()
            )

            if len(phone) < 10:
                raise ValueError(
                    f"Row {row_no}: Invalid mobile number"
                )

            phone = phone[-10:]

            name = (r.get("name") or "").strip()
            if not name:
                raise ValueError(
                    f"Row {row_no}: Client name is missing"
                )

            language = (
                "hi"
                if (r.get("language") or "").strip().lower().startswith(
                    ("h", "\u0939")
                )
                else "mr"
            )

            product_type = (
                "SIP"
                if "sip" in (r.get("product_type") or "").lower()
                else "Insurance"
            )

            consent = 0 if (
                (r.get("consent") or "yes").strip().lower()
                in ("no", "n", "0", "false", "\u0928\u093e\u0939\u0940")
            ) else 1

            records.append((
                name,
                language,
                phone,
                product_type,
                (r.get("product_name") or product_type).strip(),
                int(float(r["amount"])),
                _iso(r["renewal_date"]),
                int(float(r.get("last_contacted_days_ago") or 30)),
                consent
            ))

    except Exception as ex:
        return jsonify(error=f"Could not read file: {ex}"), 400

    if not records:
        return jsonify(error="File has no rows"), 400

    conn = get_conn()

    added = 0
    updated = 0

    try:
        for record in records:

            (
                name, language, phone, product_type,
                product_name, amount, renewal_date,
                last_contacted, consent
            ) = record

            existing = conn.execute(
                """
                SELECT id
                FROM clients
                WHERE user_id = ? AND phone = ?
                ORDER BY id
                LIMIT 1
                """,
                (u, phone)
            ).fetchone()

            if existing:

                # UPDATE EXISTING CLIENT
                conn.execute(
                    """
                    UPDATE clients
                    SET name = ?,
                        language = ?,
                        phone = ?,
                        product_type = ?,
                        product_name = ?,
                        amount = ?,
                        renewal_date = ?,
                        last_contacted_days_ago = ?,
                        consent = ?
                    WHERE id = ? AND user_id = ?
                    """,
                    (
                        name, language, phone, product_type,
                        product_name, amount, renewal_date,
                        last_contacted, consent,
                        existing["id"], u
                    )
                )

                updated += 1

            else:

                # ADD NEW CLIENT
                conn.execute(
                    """
                    INSERT INTO clients (
                        user_id, name, language, phone,
                        product_type, product_name, amount,
                        renewal_date, last_contacted_days_ago,
                        consent
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        u, name, language, phone,
                        product_type, product_name, amount,
                        renewal_date, last_contacted, consent
                    )
                )

                added += 1

        conn.commit()

    except Exception as ex:
        conn.rollback()
        return jsonify(
            error=f"Database update failed: {ex}"
        ), 500

    finally:
        conn.close()

    return jsonify(
        added=added,
        updated=updated,
        skipped=0,
        count=len(records),
        consent_assumed="consent" not in (rdr.fieldnames or [])
    )


@app.post("/api/update_message")
@auth
def update_message():
    d = request.get_json(silent=True) or {}
    chk = check_message(d.get("message", ""))
    if chk["ok"]:
        c = get_conn(); c.execute("UPDATE scheduled_messages SET message=? WHERE id=? AND user_id=?", (d["message"], int(d["id"]), U())); c.commit(); c.close()
    return jsonify(chk)


@app.get("/report")
def report():
    if "uid" not in session:
        return Response("Please login first / कृपया आधी लॉगिन करा", status=401)
    ms = rows("SELECT c.name, m.message, m.status, m.send_date FROM scheduled_messages m JOIN clients c ON c.id=m.client_id WHERE m.user_id=? ORDER BY m.id", (U(),))
    au = rows("SELECT event, COUNT(*) n FROM audit_log WHERE user_id=? GROUP BY event", (U(),))
    esc = lambda x: str(x).replace("&", "&amp;").replace("<", "&lt;")
    tr = "".join(f"<tr><td>{esc(m['name'])}</td><td>{esc(m['message'])}</td><td>{m['send_date']}</td><td>{'मंजूर' if m['status'].startswith('approved') else 'मंजुरीसाठी'}</td><td>✓ नियम तपासले</td></tr>" for m in ms)
    ev = " | ".join(f"{esc(a['event'])}: {a['n']}" for a in au)
    return Response(f"""<!doctype html><meta charset=utf-8><title>अनुपालन अहवाल</title><style>body{{font-family:Arial,'Noto Sans Devanagari',sans-serif;margin:30px}}table{{border-collapse:collapse;width:100%}}td,th{{border:1px solid #999;padding:6px;font-size:14px;text-align:left}}</style>
<h1>NiveshMitra अनुपालन अहवाल</h1><p>वापरकर्ता: {esc(session['name'])} | तारीख: {datetime.date.today()} | नोंदी: {ev}</p><p>प्रत्येक मेसेज नियम तपासणीतून (नफ्याची हमी, उत्पादनाचा सल्ला, घाई करायला लावणं) गेला आहे.</p>
<table><tr><th>क्लायंट</th><th>मेसेज</th><th>तारीख</th><th>स्थिती</th><th>तपासणी</th></tr>{tr}</table><p><button onclick="window.print()">प्रिंट / PDF जतन करा</button></p>""", mimetype="text/html")


if __name__ == "__main__":
    app.run(debug=False, threaded=True)
