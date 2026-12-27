"""Loading configuration the app."""

from functools import lru_cache
from typing import Literal

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

LogLevel = Literal['TRACE', 'DEBUG', 'INFO', 'SUCCESS', 'WARNING', 'ERROR', 'CRITICAL']

DEFAULT_LOG_FORMAT = (
    '<green>{time:YYYY-MM-DD HH:mm:ss.SSS!UTC}</green> | '
    '<level>{level: <8}</level> | '
    '<cyan>{name}</cyan>:<cyan>{function}</cyan>:<cyan>{line}</cyan> - '
    '<level>{message}</level> | {extra}'
)


class ServerSettings(BaseSettings):
    """HTTP server settings."""

    host: str = Field(..., description='Host name')
    port: int = Field(..., description='Port number')

    model_config = SettingsConfigDict(
        env_prefix='SERVER_',
        env_file='.env',
        env_file_encoding='utf-8',
        case_sensitive=False,
        extra='ignore',
    )


class LoggingSettings(BaseSettings):
    """loguru logging settings."""

    level: LogLevel = Field(..., description='Minimum log level')
    format: str = Field(default=DEFAULT_LOG_FORMAT, description='Format of log records')
    file: str = Field(
        default='src/logs/{time:YYYY-MM-DD}.log',
        description='Log file path, relative to the backend root',
    )
    rotation: str = Field(default='00:00', description='Log file rotation threshold')
    retention: str = Field(default='7 days', description='How long rotated files are kept')
    compression: str = Field(default='zip', description='Compression for rotated files')
    serialize: bool = Field(default=False, description='Emit logs as JSON')

    @field_validator('level', mode='before')
    @classmethod
    def _normalize_level(cls, value: object) -> object:
        if isinstance(value, str):
            return value.upper()
        return value

    model_config = SettingsConfigDict(
        env_prefix='LOG_',
        env_file='.env',
        env_file_encoding='utf-8',
        case_sensitive=False,
        extra='ignore',
    )


class DatabaseSettings(BaseSettings):
    """PostgreSQL connection settings."""

    model_config = SettingsConfigDict(env_prefix='DB_', env_file='.env', extra='ignore')
    host: str = 'localhost'
    port: int = Field(5432, ge=1, le=65535)
    name: str = 'fami'
    user: str = 'fami'
    password: SecretStr = Field(min_length=1)
    pool_size: int = Field(5, gt=0)
    max_overflow: int = Field(10, ge=0)


class Settings(BaseSettings):
    """Application settings loaded from environment variables and `.env`."""

    app_name: str = Field('fami Backend', description='FastAPI application title')
    app_version: str = Field('-', description='Version reported by the API')
    environment: str = Field('development', description='Environment name')
    debug: bool = Field(default=False, description='Enable Loguru backtraces')

    db: DatabaseSettings = Field(default_factory=DatabaseSettings)
    server: ServerSettings = Field(default_factory=ServerSettings)
    log: LoggingSettings = Field(default_factory=LoggingSettings)

    model_config = SettingsConfigDict(
        env_file='.env',
        env_file_encoding='utf-8',
        case_sensitive=False,
        extra='ignore',
    )

    @property
    def json_logs(self) -> bool:
        """Always emit structured logs in production."""
        return self.environment.strip().lower() in {'production', 'prod'} or self.log.serialize


@lru_cache
def get_settings() -> Settings:
    """Return the cached application settings."""
    return Settings()
