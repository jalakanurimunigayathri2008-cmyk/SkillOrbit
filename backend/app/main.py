from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.skill_gap import router as skill_gap_router
from app.api.routes.sarvam_tools import router as sarvam_tools_router
from app.config import settings


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(skill_gap_router, prefix=settings.api_v1_prefix)
app.include_router(sarvam_tools_router, prefix=settings.api_v1_prefix)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "environment": settings.environment}


@app.get(settings.api_v1_prefix)
def api_root() -> dict[str, str]:
    return {"name": "SkillOrbit API", "status": "ready"}
