from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "sqlite:///./accountpulse.db"
    nightly_refresh_hour: int = 2
    nightly_refresh_minute: int = 0
    signal_lookback_days: int = 30

    class Config:
        env_file = ".env"


settings = Settings()
