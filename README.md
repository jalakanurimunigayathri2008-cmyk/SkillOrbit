# SkillOrbit

SkillOrbit is a production-minded AI-powered career development platform for students
and aspiring professionals. The current MVP includes the Stage 1 project foundation, the Stage 2 animated
solar-system landing page, and a Sarvam-powered career profile skill-gap analyzer.

## Technology

- Frontend: React, Vite, Tailwind CSS
- Backend: Python, FastAPI
- Database: PostgreSQL, SQLAlchemy, Alembic
- AI integration: Sarvam AI chat completions through the official Python SDK

## Repository layout

```text
frontend/                 React and Vite application
backend/app/              FastAPI application package
backend/app/api/routes/   API route modules
backend/app/models/       SQLAlchemy models
backend/app/schemas/      Pydantic request and response schemas
backend/app/services/     Business and external-service logic
backend/alembic/          Database migrations
```

## Prerequisites

- Node.js 20 or newer
- Python 3.11 or newer
- PostgreSQL 16 (or Docker with Docker Compose)

## Frontend setup

```powershell
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Backend setup

```powershell
cd backend
py -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
py -m pip install --upgrade pip
py -m pip install -r requirements.txt
copy ..\.env.example .env
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000`, Swagger at `http://localhost:8000/docs`, and
health status at `http://localhost:8000/health`.

## Skill gap analyzer and Sarvam setup

The analyzer calls `POST /api/v1/skill-gap/analyze` on FastAPI. The backend sends the
role, skills, and learning level to Sarvam's official chat-completions API using
`sarvamai`; the API key is never sent to the browser.

1. Copy `.env.example` to `backend/.env` as shown in the backend setup.
2. Add your real Sarvam key to `backend/.env` as `SARVAM_API_KEY=...`.
3. Keep `SARVAM_MODEL=sarvam-105b` (or use the supported
   `sarvam-105b-conversations` model).
4. Start FastAPI and Vite. Vite proxies `/api` requests to `http://localhost:8000`.

If no key is configured, the endpoint returns HTTP 503 with setup guidance; it never
returns a fabricated AI response. Sarvam-generated guidance is labeled as AI-generated
and is not verified against live job postings. For a deployed frontend, set
`VITE_API_BASE_URL` to the public API origin in a frontend-only environment file; never
put the Sarvam key in a frontend variable.

Run backend endpoint tests with:

```powershell
cd backend
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

## PostgreSQL setup

Using Docker:

```powershell
docker compose up -d postgres
```

The default development database URL is defined in `.env.example`. Do not reuse the
development credentials in production.

## Alembic

Run migrations from the backend directory:

```powershell
alembic upgrade head
```

No application tables exist yet in Stage 1.

## Current MVP scope

The interactive landing page and skill-gap analyzer are implemented. Authentication,
user accounts, chat, HR Arena, PeerVerse, opportunity feeds, persistence, and other
dashboard modules remain out of scope. A real Sarvam response requires a valid backend
API key and available account quota.


### Additional Sarvam capabilities

- Sarvam Translate (sarvam-translate:v1) for formal translation.
- Transliteration (POST /transliterate) for Indic/Roman script conversion, optional native numerals, and spoken-form output.
- Text Language Identification (POST /text-lid) for language and script detection.
- Sarvam Prism (POST /v2/systemone) for typed, probabilistic career-readiness and next-focus signals. These are learning suggestions, not hiring or admissions decisions.

All Sarvam requests are routed through FastAPI; the API key remains on the backend.
