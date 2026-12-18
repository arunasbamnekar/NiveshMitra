# NiveshMitra Agent

An AI agent for small-town mutual fund distributors and insurance agents (Marathi and Hindi).
Give it a goal such as "Prepare this week's follow-ups". It plans the steps, calls tools, checks every
message with a compliance guard, corrects unsafe drafts, and schedules messages for the distributor's approval.
All client data is **synthetic** (50 fake clients). Nothing is actually sent to anyone.

## Two modes (be honest about this in your demo)
| Mode | When | What it is |
|---|---|---|
| `llm` | `ANTHROPIC_API_KEY` is set | A real LLM does the reasoning, plans and chooses the tools. **Use this mode for the Intel submission and demo video.** |
| `offline` | no key | A scripted planner for testing. Same tools and loop, but fixed rules, NOT an AI model. |

The LLM-mode code was tested with a fake LLM (`test_agent.py`). Test it once with your real API key before recording.

## Setup (Python 3.10+)
```
pip install flask
python db.py                 # creates the synthetic database
```
LLM mode: set a key, optionally a model name.
```
Windows (cmd):   set ANTHROPIC_API_KEY=your_key_here
Windows (PowerShell): $env:ANTHROPIC_API_KEY="your_key_here"
Mac/Linux:       export ANTHROPIC_API_KEY=your_key_here
```
Default model is `claude-sonnet-5-5` (change with `NIVESHMITRA_MODEL`). If you use another LLM provider, only
`call_llm()` in `agent.py` needs changing.

## Run
```
python db.py                 # NEW database (deletes the old one). Local demo login: demo / demo12345
python app.py                # web UI at http://127.0.0.1:5000
python agent.py "Prepare this week's follow-ups"     # command line
python eval_compliance.py    # 50-question guard test
python test_agent.py         # loop + safety tests (no API key needed)
```

## Files
- `db.py` synthetic SQLite data, audit log table
- `tools.py` the 6 tools the agent can call
- `compliance.py` guard for messages and requests (English, Roman and Devanagari Marathi/Hindi)
- `agent.py` the agent loop (LLM mode + offline mode), input guard, audit logging
- `app.py` web UI with approve buttons and audit log
- `eval_compliance.py`, `test_agent.py` tests

## Safety design
1. Input guard refuses product advice or guaranteed-return requests before the LLM is called.
2. `schedule_message` runs the compliance check itself, so an unsafe message cannot be scheduled even if the LLM forgets.
3. Scheduled messages wait for human approval. Every step is written to the audit log.

## Demo video script (2-3 minutes)
1. Problem in one sentence.
2. Run the goal "Prepare this week's follow-ups": show the plan and each tool call on screen.
3. Run the unsafe-draft test (or ask the LLM for a "convincing" message): show the guard failing it and the agent rewriting it.
4. Run the refusal test ("Which mutual fund should Ramesh buy?").
5. Approve a message, show the audit log, then show the 50-question result.

## Known limits (say these honestly)
- The guard is rule-based. It is not perfect and misses new phrasings. The 50-question test was written by the team,
  and rules were improved after the first run (first run: 47/50), so 50/50 is NOT a fair estimate of real-world accuracy.
- Voice (Whisper / gTTS) is not included yet. Add it only if time allows; the agent works with text.
- Messages are never actually sent. Sending needs WhatsApp/SMS APIs and client consent.

## Web UI (v2) and deployment
The UI is `static/index.html` (Preact + Tailwind from CDNs, no build step, needs internet in the browser).
Steps appear live through Server-Sent Events (`/api/stream`). Voice input uses the browser's speech recognition (Chrome/Edge).

Deploy (Render, Railway or similar), only for PRACTICE and keep the repo/link private until the event rules are clear:
1. Push this folder to a PRIVATE GitHub repo.
2. New Web Service. Build: `pip install -r requirements.txt`. Start: `gunicorn app:app --threads 8 --timeout 180`.
3. Add environment variable `ANTHROPIC_API_KEY` for LLM mode.
Free hosts sleep when idle and reset the SQLite file on restart (it re-seeds itself).

## Hackathon rule reminder
CMR FAQ: a readymade project cannot be brought; build within the 36 hours. Use this code to PRACTISE.
At the event start from an empty folder and a new repository.


## v4: accounts and privacy
Flow: Welcome screen -> Create Account -> Login -> Dashboard. Every user has their own clients, messages and log.
Passwords are stored hashed, login locks for 5 minutes after 5 wrong tries, every API route needs login, and every query is limited to the logged-in user.
Set `SECRET_KEY` as an environment variable when you deploy. Run `python test_agent.py` to check the separation, consent and fallback tests.
Consent: clients with consent = no are never messaged (CSV column `consent`, yes/no).
AI second check: when `ANTHROPIC_API_KEY` is set, every message is also reviewed by the AI after the rules pass. If the AI is down, the agent switches to safe template mode.


## Updated UI modules
The web interface keeps the existing NiveshMitra navy/white visual style and adds:
- **Work:** follow-up planner, client renewal priorities, AI Message Studio, compliance check, and approval queue.
- **Safety:** compliance test overview, safety alerts, and user-scoped activity logs.
- **Calendar:** client renewal calendar and account-scoped insights/report links.
- **Assistant:** browser speech recognition preview, help topics, language toggle, and logout/settings shortcuts.

The new message workflow drafts using the existing client-language templates, runs the existing compliance checks, and places approved-safe drafts into the human approval queue. It does not automatically send WhatsApp/SMS messages. Speech recognition depends on browser support and microphone permission.

CSV uploads now append imported clients instead of deleting the signed-in user's existing client and scheduled-message records. Browser Back from the authenticated app clears the server session and returns to the login screen.

## Consent safety gate (updated)
- CSV imports require explicit consent: only `yes/y/1/true/हो/होय` is treated as consent.
- Missing, blank, `no`, or unrecognized consent values are stored as no-consent.
- Messages cannot be drafted or queued for approval for clients without consent.
- Consent is checked again at approval time; if it was withdrawn after drafting, approval is blocked.
- New client rows default to `consent=0` unless consent is explicitly supplied.

## Live LLM setup (required for open-ended AI chat)

NiveshMitra now includes an open-ended conversational AI panel (Marathi, Hindi and English) powered by the Anthropic Messages API. It is not a fixed FAQ/keyword chatbot. The assistant can use the signed-in user's client tools when relevant (search clients, check renewals, rank clients, draft messages, run compliance checks and place compliant drafts into the approval queue). It cannot approve or send messages automatically.

1. Install dependencies: `pip install -r requirements.txt`.
2. Copy `.env.example` to `.env` in this project folder.
3. Set `ANTHROPIC_API_KEY` to your own Anthropic API key. Optionally set `NIVESHMITRA_MODEL` and a strong `SECRET_KEY`.
4. Start the app with `python app.py` (or the configured Gunicorn command).
5. Log in and open **Chat with AI** at the bottom-right.

Keep `.env` private. Never commit it or share it in the project ZIP. The provided ZIP contains only `.env.example`, not a real key. If the API key is missing, invalid, out of credit or the provider is unreachable, the app reports an error rather than pretending a scripted answer came from an LLM. The separate offline planner remains available only when explicitly selected in code for tests; normal `auto` runs now require the LLM.

### Safety and limitations

- All client tools receive the authenticated account ID from the server; the model cannot choose another account.
- The chat keeps the most recent 16 user/assistant messages for context per request. Chat history is held in the browser session state and is not persisted as a server-side conversation archive.
- Scheduling only creates a pending-approval record. The human must approve it; the application does not send WhatsApp/SMS messages automatically.
- The assistant is not a licensed financial advisor and refuses personalized product recommendations, buy/sell/switch instructions and guaranteed-return claims.
- This build uses Anthropic as its LLM provider. A valid API key, network access and provider quota are required for live inference.
