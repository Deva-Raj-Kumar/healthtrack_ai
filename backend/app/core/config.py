"""Application configuration loaded from environment variables."""

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """Centralized application settings backed by environment variables."""

    app_name: str = Field(default="HealthTrack AI")
    app_version: str = Field(default="1.0.0")
    environment: str = Field(default="development")
    debug: bool = Field(default=False)

    # Database URL (MySQL 8 default via PyMySQL driver; override in .env)
    database_url: str = Field(
        default="mysql+pymysql://healthtrack_user:CHANGE_ME_PASSWORD@localhost:3306/healthtrack_ai"
    )

    # Comma-separated CORS origins
    cors_origins: str = Field(default="http://localhost:3000,http://127.0.0.1:3000")

    # Machine Learning model artifact settings
    model_path: str = Field(default="app/ml/model.pkl")
    model_name: str = Field(default="LogisticRegressionSymptomClassifier")
    model_version: str = Field(default="1.0.0")

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> List[str]:
        """Parse comma-separated CORS origins into a clean list."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def resolved_model_path(self) -> Path:
        """Resolve model artifact path relative to backend root when not absolute."""
        candidate = Path(self.model_path)
        if candidate.is_absolute():
            return candidate
        return BASE_DIR / candidate


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return cached settings instance."""
    return Settings()
