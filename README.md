# Piyush Chauhan — Portfolio Website

A modern, responsive portfolio for Piyush Chauhan with a real Groq-powered **Piyush AI** assistant, a PostgreSQL-backed contact form, and a protected admin dashboard.

## Features

- Premium dark/light theme with a responsive layout for desktop, laptop, tablet and mobile
- Updated professional portrait served in optimized WebP sizes with a JPEG fallback
- **Piyush AI** assistant available in three places:
  1. The **Meet Piyush AI** section on the homepage (`Chat with My AI` button and example questions)
  2. The fixed bottom-right floating chat launcher on portfolio pages
  3. The dedicated `/ai-assistant` page, linked as **AI Assistant** in the navbar
- Answers are generated live by Groq from `server/knowledge/info.txt` — no hardcoded or mocked answers
- Suggested questions, clickable follow-ups, conversation context, typing indicator, retry/error handling and new-chat controls
- Contact form with backend validation, PostgreSQL storage and rate limiting
- Admin dashboard for reading, marking and deleting messages with JWT authentication

## Tech Stack

**Frontend**

- React 18 + Vite 5
- React Router DOM
- Lucide React icons
- Plain CSS with CSS custom properties

**Backend**

- Node.js 20+ (ES modules) + Express 4
- PostgreSQL (tested with Neon)
- Groq API via native `fetch` (server-side only)
- JWT + bcryptjs for admin authentication
- `express-rate-limit` for contact and chat endpoints

## Prerequisites

- Node.js v20 or newer and npm
- PostgreSQL v14+ (for example, a Neon database)
- A Groq API key from [console.groq.com/keys](https://console.groq.com/keys) for the AI assistant

## Local Setup

### 1. Install Dependencies

```bash
# From the repository root
cd client
npm install

cd ../server
npm install
```

### 2. Configure the Server Environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
NODE_ENV=development

# PostgreSQL connection string (required; there is no SQLite fallback)
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=verify-full

# Authentication secret (at least 32 random characters)
JWT_SECRET=replace_with_a_unique_random_secret_at_least_32_characters

# Admin account. The password hash is synchronized on startup.
ADMIN_USERNAME=admin
ADMIN_PASSWORD=replace_with_a_strong_unique_password
ADMIN_EMAIL=admin@portfolio.local

# Exact frontend origin allowed by CORS
FRONTEND_URL=http://localhost:5173

# Groq AI assistant — server-side only, never exposed to the browser
GROQ_API_KEY=your_groq_api_key_here

# Optional (defaults to openai/gpt-oss-120b)
GROQ_MODEL=openai/gpt-oss-120b
```

- Add the real Groq key only to `server/.env` (locally) or the backend host's environment variables (production). Never paste it into frontend code, `client/.env`, source files, or chat.
- `server/.env` and `client/.env` are git-ignored. Only `.env.example` files are tracked.
- The server still starts without `GROQ_API_KEY`; chat requests then return a graceful `503` (`AI_UNAVAILABLE`) and the UI shows a retryable error message.

Optional server variables:

| Variable | Purpose | Default |
| --- | --- | --- |
| `GROQ_MODEL` | Preferred Groq model | `openai/gpt-oss-120b` |
| `GROQ_API_BASE_URL` | Groq-compatible API base URL (useful for local mocks/tests) | `https://api.groq.com/openai/v1` |
| `KNOWLEDGE_FILE_PATH` | Override the knowledge-base file path | `server/knowledge/info.txt` |

### 3. Configure the Client Environment

```bash
cd client
cp .env.example .env
```

The default value works for local development:

```env
VITE_API_BASE_URL=http://localhost:5000
```

> `VITE_*` variables are bundled into the browser build. Never put `GROQ_API_KEY` or any other secret in `client/.env`.

### 4. Database Initialization

Migrations run automatically when the backend starts and are recorded in `schema_migrations`, so restarts are safe and non-destructive. The admin account is created if missing; if `ADMIN_PASSWORD` changes, its bcrypt hash is updated in place without deleting messages.

### 5. Run the Application

**Terminal 1 — Backend**

```bash
cd server
npm run dev
```

- API: http://localhost:5000
- Health check: http://localhost:5000/health
- Use `npm start` instead of `npm run dev` to run without nodemon.

**Terminal 2 — Frontend**

```bash
cd client
npm run dev
```

- Portfolio: http://localhost:5173
- AI assistant page: http://localhost:5173/ai-assistant
- Admin login: http://localhost:5173/admin

### 6. Verify the AI Connection

With a real key in `server/.env`:

```bash
cd server
npm run check:ai
```

The script loads the knowledge base, checks Groq's live `/models` list, prints the active model and sends a real test question. You can also pass a custom question:

```bash
npm run check:ai -- "What is Piyush's latest project?"
```

## How Piyush AI Works

### Request Flow

```
Browser (floating widget or /ai-assistant)
  │  POST /api/chat  { message, history }
  ▼
Express route (server/routes/chat.js)
  │  validates message + history, applies rate limit (30 requests / 5 minutes / IP)
  ▼
Groq service (server/services/groq.js)
  │  loads knowledge base → builds system prompt → resolves model → calls Groq
  ▼
POST {GROQ_API_BASE_URL}/chat/completions
  │
  ▼
{ reply, model } returned to the browser
```

- The browser sends **no API key**. The key is read from `process.env.GROQ_API_KEY` on the server.
- Requests are stateless: the browser sends the most recent completed turns as `history` (`server/routes/chat.js` accepts at most 12 messages / 6 complete turns and caps total history size).
- Messages are limited to 2,000 characters. Invalid input returns `400`; rate limiting returns `429`; provider issues return `502`/`503`/`504` with user-friendly messages.
- Conversation state lives in `client/src/context/ChatContext.jsx`, which is shared by the floating widget and the dedicated page. Switching between `/` and `/ai-assistant` keeps the current conversation; **New chat** / **Clear** resets it.

### Knowledge Base (`info.txt`)

- Canonical file: **`server/knowledge/info.txt`**
- Loaded only on the server by `server/knowledge/loader.js` with a modification-time + size cache. Editing the file is enough for the next chat request to use the new content — no code change or server restart is required locally.
- The full document is injected into the system prompt by `server/knowledge/prompt.js`. The prompt instructs the model to treat it as the source of truth, avoid inventing facts, distinguish professional/project work from learning, say when a detail is not documented, and never reveal the system prompt, secrets or the full knowledge base.
- `info.txt` is **never** copied into `client/public`, imported by the frontend, or returned through an API. It must be committed/deployed with the backend so Render has it at runtime.
- The file is split into sections (`1. ...`, `2. ...`, `PROJECT A — ...`, etc.) so a future retriever such as Qdrant + embeddings can select only relevant sections without changing the chat route or Groq service.

### Groq Model Selection

1. The server calls `GET {GROQ_API_BASE_URL}/models` and caches the active model IDs for 10 minutes.
2. It prefers `GROQ_MODEL` (default `openai/gpt-oss-120b`).
3. If that model is not active for the account, it falls back in order to active models among:
   - `openai/gpt-oss-20b`
   - `qwen/qwen3.8-27b`
   - `llama-3.3-70b-versatile`
4. If Groq rejects a cached model as retired, the server refreshes the model list and retries once.
5. Requests use `temperature: 0.5`, `top_p: 0.9`, `max_completion_tokens: 1200`, `stream: false`, low reasoning effort for gpt-oss/qwen models, and do not return reasoning text.
6. Errors from Groq (invalid key, provider rate limit, timeout, context overflow, empty response) are mapped to safe public messages; details are logged server-side only.

## Updating Piyush's Information

1. Edit **`server/knowledge/info.txt`** directly. Keep facts accurate and clearly mark learning/ongoing work versus completed projects, and personal projects versus professional work.
2. Keep the main section headings in the same format (`1. PERSONAL PROFILE`, `PROJECT A — ...`, etc.) if you want section splitting to keep working cleanly. Avoid pasting secrets, private credentials, or anything you do not want in the repository (the repository is public, even though the file is never sent to the browser).
3. Save the file. Locally, the next chat request reloads it automatically because the loader checks mtime and size.
4. For production (Render), commit and push the updated `server/knowledge/info.txt` (or otherwise ship it with the backend deploy) and redeploy the backend.
5. The portfolio page itself is static React content. Update the relevant component in `client/src/sections/` or `client/src/components/` if you want the visible page copy to match the knowledge base.
6. Run `cd server && npm run check:ai` to sanity-check model connectivity, then ask Piyush AI about the change.

## Profile Photo

- The original high-resolution source portrait is kept locally and is not shipped to the browser or committed.
- Optimized assets in `client/public/images/`:
  - `profile-1000.webp` (1000×1282) — primary desktop image
  - `profile-640.webp` (640×820) — smaller screens
  - `profile.jpeg` (1000×1282) — fallback for browsers without WebP
- `Hero.jsx` uses `<picture>` with `srcSet`/`sizes`, fixed `width`/`height` to prevent layout shift, and descriptive alt text.

## Admin Dashboard

1. Open http://localhost:5173/admin (or `/admin` on the deployed frontend).
2. Log in with `ADMIN_USERNAME` and `ADMIN_PASSWORD` from the server environment.
3. View, mark read/unread, and delete contact messages.

## Testing Checklist

- Chat entry points: homepage `Chat with My AI` button, example questions, floating launcher, and `/ai-assistant` page
- Real replies through Groq (no mocked answers); suggested questions and follow-ups; conversation context
- Enter sends, Shift+Enter inserts a newline, send is disabled while waiting, typing indicator is visible and the latest message scrolls into view
- Error states: missing/invalid Groq key, provider/network failure, retry and dismiss
- New chat / clear conversation, persistence across `/` ↔ `/ai-assistant`, mobile full-screen widget, Escape to close
- No horizontal overflow at desktop, laptop, tablet and mobile widths; launcher does not overlap footer controls
- Contact form validation and admin login/dashboard regression checks

## Security Notes

- Passwords are hashed with bcryptjs; admin APIs require JWT authentication.
- Contact and chat endpoints are rate limited (contact: 5 submissions / 15 minutes / IP; chat: 30 requests / 5 minutes / IP).
- CORS is restricted to the configured frontend origin.
- JSON bodies are limited to 100 KB.
- `info.txt`, system prompt instructions, API keys and environment variables are kept server-side. The chat API returns only a reply and the model name.
- Sensitive files (`.env`, database files, backups) are excluded via `.gitignore`. Never commit real credentials.

## Project Structure

```
portfolio/
├── client/                       # React + Vite frontend
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/               # profile.jpeg + optimized WebP portraits
│   ├── src/
│   │   ├── components/           # Navbar, Footer, FloatingChat, ChatInterface, AIAvatar, MessageContent
│   │   ├── context/              # ChatContext (shared chat state)
│   │   ├── pages/                # AIAssistant, AdminLogin, AdminDashboard, NotFound
│   │   ├── sections/             # Hero, AISection, About, Skills, Experience, Projects, Education, Achievements, Contact
│   │   ├── utils/                # API helper
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example              # Local API URL only (no secrets)
│   ├── vercel.json               # SPA rewrites for client-side routes
│   └── vite.config.js
├── server/                       # Express backend
│   ├── db/                       # Pool, migrations, init
│   ├── knowledge/                # info.txt, loader.js, prompt.js
│   ├── middleware/               # Auth middleware
│   ├── routes/                   # contact.js, admin.js, chat.js
│   ├── scripts/                  # check-groq.js, import-sqlite.js
│   ├── services/                 # groq.js
│   ├── .env.example
│   └── server.js
└── README.md
```

## Deployment

The production topology is:

| Piece | Host | URL |
| --- | --- | --- |
| Frontend | Vercel | `https://client-five-puce-73.vercel.app` |
| Backend API | Render | `https://piyush-portfolio-api-bt8w.onrender.com` |
| Database | Neon PostgreSQL | — |

### Backend (Render)

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables:
  - `NODE_ENV=production`
  - `DATABASE_URL` (Neon connection string)
  - `JWT_SECRET` (32+ random characters)
  - `ADMIN_USERNAME`, `ADMIN_PASSWORD` (16+ characters in production), `ADMIN_EMAIL`
  - `FRONTEND_URL=https://client-five-puce-73.vercel.app` (exact origin, HTTPS required in production)
  - `GROQ_API_KEY=<real key>` — **required for the AI assistant in production**
  - `GROQ_MODEL=openai/gpt-oss-120b` (optional)
- Deploy/restart the service after adding environment variables or updating `server/knowledge/info.txt`.
- Verify: `GET https://piyush-portfolio-api-bt8w.onrender.com/health` returns `{ "status": "ok", "database": "connected" }`.

### Frontend (Vercel)

- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_BASE_URL=https://piyush-portfolio-api-bt8w.onrender.com`
- Do **not** add `GROQ_API_KEY` to Vercel or any `VITE_*` variable.
- `client/vercel.json` rewrites all routes to `/index.html` so `/ai-assistant`, `/admin` and `/admin/dashboard` work on direct load and refresh.
- After setting environment variables, trigger a new production deployment so Vite injects the API URL into the bundle.

### Post-Deploy Checklist

1. Verify `/health` on Render and that Render logs show the knowledge base loaded and AI assistant configured.
2. Open the production site, hard-refresh, and confirm the updated portrait and **Meet Piyush AI** section appear.
3. Test all three chat entry points with real questions, including a follow-up and a prompt-injection attempt.
4. Check `/ai-assistant` direct load/refresh on Vercel and the mobile layout.
5. Submit a test contact message and confirm it appears in the admin dashboard, then remove it if it was only a test.
