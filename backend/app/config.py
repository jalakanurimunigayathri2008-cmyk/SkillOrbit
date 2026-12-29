from typing import Literal

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "SkillOrbit API"
    environment: str = "development"
    api_v1_prefix: str = "/api/v1"
    cors_origins: list[str] = ["http://localhost:5173", "https://skillorbit-frontend.vercel.app"]

    database_url: str = "postgresql+psycopg://skillorbit:skillorbit@localhost:5432/skillorbit"
    sarvam_api_key: str | None = None
    sarvam_model: Literal["sarvam-105b", "sarvam-105b-conversations"] = "sarvam-105b"

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: object) -> object:
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
