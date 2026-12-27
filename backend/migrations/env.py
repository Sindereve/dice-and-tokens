"""Run PostgreSQL migrations with application connection settings."""

import asyncio
from typing import TYPE_CHECKING

from alembic import context
from sqlalchemy import pool
from sqlalchemy.ext.asyncio import create_async_engine

from src.config.config import DatabaseSettings
from src.db.base import Base
from src.db.engine import database_url

if TYPE_CHECKING:
    from sqlalchemy.engine import Connection


def migrate(connection: Connection) -> None:
    """Apply revisions in a transaction."""
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()


async def run() -> None:
    """Use a short-lived connection outside the web server pool."""
    engine = create_async_engine(
        database_url(DatabaseSettings()), poolclass=pool.NullPool
    )
    try:
        async with engine.connect() as connection:
            await connection.run_sync(migrate)
    finally:
        await engine.dispose()


if context.is_offline_mode():
    context.configure(dialect_name='postgresql', literal_binds=True)
    with context.begin_transaction():
        context.run_migrations()
else:
    asyncio.run(run())
