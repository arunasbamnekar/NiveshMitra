
"""SQLite database with SYNTHETIC client data (no real people, no real phone numbers)."""
import sqlite3, random, datetime, os
from werkzeug.security import generate_password_hash, check_password_hash

DB_PATH = os.environ.get("NIVESHMITRA_DB", os.path.join(os.path.dirname(os.path.abspath(__file__)), "niveshmitra.db"))

FIRST_MR = ["Ramesh", "Suresh", "Sunita", "Anita", "Prakash", "Vandana", "Sanjay", "Meena", "Ganesh", "Rekha",
            "Dilip", "Kavita", "Anil", "Shobha", "Vijay", "Mangal", "Sachin", "Pooja", "Mahesh", "Asha"]
FIRST_HI = ["Rajesh", "Sunil", "Priya", "Neha", "Amit", "Seema", "Deepak", "Kiran", "Manoj", "Rani",
            "Vikas", "Geeta", "Rohit", "Sarita", "Ajay", "Usha", "Naresh", "Pushpa", "Arun", "Lata"]
SURNAMES = ["Patil", "Jadhav", "Shinde", "Pawar", "More", "Kulkarni", "Deshmukh", "Gaikwad", "Kadam",
            "Sharma", "Verma", "Gupta", "Yadav", "Joshi", "Mishra"]
SIP_PRODUCTS = ["Sample Equity SIP", "Sample Balanced SIP", "Sample Index SIP", "Sample Tax-Saver SIP"]
INS_PRODUCTS = ["Sample Term Policy", "Sample Health Policy", "Sample Endowment Policy"]


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


SCHEMA = """
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password_hash TEXT, display_name TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS clients (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, name TEXT, language TEXT, phone TEXT,
  product_type TEXT, product_name TEXT, amount INTEGER, renewal_date TEXT, last_contacted_days_ago INTEGER, consent INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS scheduled_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, client_id INTEGER, message TEXT,
  send_date TEXT, status TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, ts TEXT, run_id TEXT, event TEXT, detail TEXT);

CREATE TABLE IF NOT EXISTS chat_conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL DEFAULT 'New Chat',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    actions_json TEXT,
    created_at TEXT NOT NULL
);
"""


def init_db(force=False):
    if force and os.path.exists(DB_PATH):
        os.remove(DB_PATH)
    if os.path.exists(DB_PATH):  # old single-user database: keep a backup, start fresh
        c = sqlite3.connect(DB_PATH); cols = [r[1] for r in c.execute("PRAGMA table_info(clients)")]; c.close()
        if cols and "user_id" not in cols:
            os.replace(DB_PATH, DB_PATH + ".old")
    c = get_conn(); c.executescript(SCHEMA)
    # Migrate older databases so omitted consent can never default to permission.
    info = c.execute("PRAGMA table_info(clients)").fetchall()
    consent_col = next((r for r in info if r["name"] == "consent"), None)
    if consent_col and str(consent_col["dflt_value"]).strip("'\"") == "1":
        c.executescript("""
        CREATE TABLE clients_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, name TEXT, language TEXT, phone TEXT,
          product_type TEXT, product_name TEXT, amount INTEGER, renewal_date TEXT,
          last_contacted_days_ago INTEGER, consent INTEGER NOT NULL DEFAULT 0
        );
        INSERT INTO clients_new (id,user_id,name,language,phone,product_type,product_name,amount,renewal_date,last_contacted_days_ago,consent)
        SELECT id,user_id,name,language,phone,product_type,product_name,amount,renewal_date,last_contacted_days_ago,consent FROM clients;
        DROP TABLE clients;
        ALTER TABLE clients_new RENAME TO clients;
        """)
    c.commit(); c.close()


def seed_sample(conn, uid):
    """50 SYNTHETIC clients for one user. Every 10th client has NOT given consent."""
    rng = random.Random(42); today = datetime.date.today(); rows = []
    for i in range(1, 51):
        lang = "mr" if i <= 30 else "hi"
        name = f"{rng.choice(FIRST_MR if lang == 'mr' else FIRST_HI)} {rng.choice(SURNAMES)}"
        if rng.random() < 0.65:
            ptype, pname, amount = "SIP", rng.choice(SIP_PRODUCTS), rng.randrange(500, 10001, 500)
        else:
            ptype, pname, amount = "Insurance", rng.choice(INS_PRODUCTS), rng.randrange(3000, 30001, 1000)
        ahead = rng.randint(0, 7) if i % 4 == 0 else rng.randint(8, 45)
        rows.append((uid, name, lang, f"90000{i:05d}", ptype, pname, amount,
                     (today + datetime.timedelta(days=ahead)).isoformat(), rng.randint(3, 120), 0 if i % 10 == 0 else 1))
    conn.executemany("INSERT INTO clients (user_id,name,language,phone,product_type,product_name,amount,renewal_date,last_contacted_days_ago,consent) "
                     "VALUES (?,?,?,?,?,?,?,?,?,?)", rows)


def create_user(username, password, display_name=""):
    """Returns the new user id, or None if the username is taken. The password is stored hashed."""
    conn = get_conn()
    try:
        cur = conn.execute("INSERT INTO users (username, password_hash, display_name, created_at) VALUES (?,?,?,?)",
                           (username.lower(), generate_password_hash(password), display_name or username,
                            datetime.datetime.now().isoformat(timespec="seconds")))
        seed_sample(conn, cur.lastrowid); conn.commit(); return cur.lastrowid
    except sqlite3.IntegrityError:
        return None
    finally:
        conn.close()


def verify_user(username, password):
    conn = get_conn(); r = conn.execute("SELECT * FROM users WHERE username=?", (username.lower(),)).fetchone(); conn.close()
    return r if r and check_password_hash(r["password_hash"], password) else None


if __name__ == "__main__":
    init_db(force=True)
    create_user("demo", "demo12345", "Ramesh Kaka")
    print("Database created. Local demo login: username demo, password demo12345")
