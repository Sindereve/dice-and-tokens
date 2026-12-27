"""Database engine construction."""

from typing import TYPE_CHECKING

from sqlalchemy import URL
from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine

if TYPE_CHECKING:
    from src.config.config import DatabaseSettings


def database_url(db: DatabaseSettings) -> URL:
    """Build a connection URL without interpolating credentials."""
    return URL.create(
        'postgresql+psycopg',
        username=db.user,
        password=db.password.get_secret_value(),
        host=db.host,
        port=db.port,
        database=db.name,
    )


def create_engine(db: DatabaseSettings) -> AsyncEngine:
    """Create a pool local to the application lifespan."""
    return create_async_engine(
        database_url(db),
        pool_pre_ping=True,
        pool_size=db.pool_size,
        max_overflow=db.max_overflow,
        hide_parameters=True,
    )
