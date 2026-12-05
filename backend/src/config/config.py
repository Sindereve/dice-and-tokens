"""Loading configuration the app."""

from functools import lru_cache
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

LogLevel = Literal['TRACE', 'DEBUG', 'INFO', 'SUCCESS', 'WARNING', 'ERROR', 'CRITICAL']

DEFAULT_LOG_FORMAT = (
    '<green>{time:YYYY-MM-DD HH:mm:ss.SSS}</green> | '
    '<level>{level: <8}</level> | '
    '<cyan>{name}</cyan>:<cyan>{function}</cyan>:<cyan>{line}</cyan> - '
    '<level>{message}</level>'
)


class ServerSettings(BaseSettings):
    """HTTP server settings."""

    host: str = Field(..., description='Host name')
    port: int = Field(..., description='Port number')
    reload: bool = Field(..., description='Reload service')
    workers: int = Field(..., description='Count workers')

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
    file: str | None = Field(
        None,
        description='Log file path; logs go only to stderr when unset',
    )
    rotation: str = Field(default='10 MB', description='Log file rotation threshold')
    retention: str = Field(
        default='7 days', description='How long rotated files are kept'
    )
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


class Settings(BaseSettings):
    """Application settings loaded from environment variables and `.env`."""

    app_name: str = Field('DAT Backend', description='FastAPI application title')
    app_version: str = Field('-', description='Version reported by the API')
    environment: str = Field('development', description='Environment name')
    debug: bool = Field(
        default=False, description='Enable loguru backtrace/diagnose output'
    )

    server: ServerSettings = Field(default_factory=ServerSettings)
    log: LoggingSettings = Field(default_factory=LoggingSettings)

    model_config = SettingsConfigDict(
        env_file='.env',
        env_file_encoding='utf-8',
        case_sensitive=False,
        extra='ignore',
    )


@lru_cache
def get_settings() -> Settings:
    """Return the cached application settings."""
    return Settings()
