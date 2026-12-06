from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/candidate_matching"
    JWT_SECRET_KEY: str = "change-me"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440
    GEMINI_API_KEY: str = "your-key-here"


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings instance loaded from environment variables and .env."""
    return Settings()


settings = get_settings()
