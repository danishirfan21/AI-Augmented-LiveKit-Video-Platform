from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    livekit_api_key: str
    livekit_api_secret: str
    livekit_url: str
    openai_api_key: str

    class Config:
        env_file = ".env"

settings = Settings()
