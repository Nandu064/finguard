from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Stored as a plain string — parsed into a list by main.py.
    # On Render set as:  http://localhost:3000,https://your-app.vercel.app
    ALLOWED_ORIGINS: str = "http://localhost:3000"
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    PRICE_CACHE_TTL_SECONDS: int = 900  # 15 minutes

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
