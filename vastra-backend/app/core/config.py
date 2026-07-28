from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./vastra.db"

    secret_key: str = "dev-secret-key-change-me"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7  # 7 days

    free_shipping_threshold: float = 2999
    flat_shipping_fee: float = 199
    tax_rate: float = 0.05

    cors_origins: str = "http://localhost:3000"

    razorpay_key_id: str = ""
    razorpay_key_secret: str = ""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def is_razorpay_mock(self) -> bool:
        return not bool(self.razorpay_key_id.strip() and self.razorpay_key_secret.strip())


settings = Settings()
