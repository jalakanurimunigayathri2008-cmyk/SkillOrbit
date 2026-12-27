# SkillOrbit architecture

## Overview

SkillOrbit uses an independent React/Vite frontend and FastAPI backend:

```text
React frontend
      |
      | REST/JSON over HTTPS
      v
FastAPI application
      |
      +--> SQLAlchemy --> PostgreSQL
      |
      +--> Sarvam AI SDK --> Sarvam chat completions
```

## Current MVP boundaries

The frontend is a Vite application with Tailwind CSS. The backend is a modular FastAPI
application with environment-based settings and SQLAlchemy database configuration.
Alembic manages schema migrations. The public skill-gap analyzer accepts a target role,
current skills and learning level, then calls Sarvam on the server. The solar-system
landing page and its presentation remain independent of the backend.

## Backend modules

- `api/routes`: HTTP route adapters
- `services`: business rules and external integrations
- `schemas`: validated API request and response types
- `models`: SQLAlchemy persistence entities

`POST /api/v1/skill-gap/analyze` is implemented in `app/api/routes/skill_gap.py`. Its
business logic calls the official `sarvamai` SDK from `app/services/skill_gap.py`; the
API key is loaded from backend environment configuration. The service requests JSON
output and validates it with Pydantic before returning it.

## Planned service separation

Authentication, user profiles, avatars, persistent career profiles, HR assessment,
opportunities, PeerVerse, notifications, and Orbit chatbot are not implemented in this
MVP.

## Database

PostgreSQL is the primary database. SQLAlchemy is the ORM and Alembic owns schema
migrations. The current analyzer does not persist profile or analysis data.

## API design

The versioned API prefix is `/api/v1`. The `/health` endpoint is intentionally simple
and is used for process checks. Swagger and ReDoc are available in development. Vite
proxies `/api` to the local backend during development.

## Security boundary

Secrets are read from environment variables and must never be committed. The backend
owns all authentication and authorization decisions. The browser must never receive
password hashes, API keys, database credentials, or private server configuration.
