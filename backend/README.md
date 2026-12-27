# SkillOrbit backend

This is the FastAPI backend for SkillOrbit. It provides health and API discovery endpoints,
SQLAlchemy and Alembic configuration, and the Sarvam-powered skill-gap endpoint.

## Start the API

From this directory:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
copy ..\.env.example .env
```

Set `SARVAM_API_KEY` in `.env`, then run `uvicorn app.main:app --reload`. The analyzer
endpoint is `POST /api/v1/skill-gap/analyze`. Without a key it returns a clear HTTP 503
configuration error and does not generate demo content.

Run endpoint tests using `.\.venv\Scripts\python.exe -m unittest discover -s tests -v`.
