"""Migrate only the dedicated test database and isolate each test."""

from typing import TYPE_CHECKING

import pytest
import pytest_asyncio
from alembic import command
from alembic.config import Config
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from src.app import create_app
from src.config.config import Settings
from src.db.engine import create_engine

if TYPE_CHECKING:
    from collections.abc import AsyncIterator, Iterator

    from fastapi import FastAPI


@pytest.fixture(scope='session')
def test_settings() -> Iterator[Settings]:
    """Never use the developer's configured database for integration tests."""
    with pytest.MonkeyPatch.context() as patch:
        patch.setenv('DB_NAME', 'fami_test')
        settings = Settings()
        if settings.db.name != 'fami_test':
            pytest.fail('Integration tests require fami_test')
        command.upgrade(Config('alembic.ini'), 'head')
        yield settings


@pytest_asyncio.fixture
async def application(test_settings: Settings) -> AsyncIterator[FastAPI]:
    """Run service commits inside savepoints on a rollback-only connection."""
    app = create_app(test_settings)
    async with app.router.lifespan_context(app):
        engine = create_engine(test_settings.db)
        try:
            async with engine.connect() as connection:
                transaction = await connection.begin()
                app.state.sessions = async_sessionmaker(
                    connection,
                    expire_on_commit=False,
                    join_transaction_mode='create_savepoint',
                )
                try:
                    yield app
                finally:
                    await transaction.rollback()
        finally:
            await engine.dispose()


@pytest_asyncio.fixture
async def session(application: FastAPI) -> AsyncIterator[AsyncSession]:
    """Provide a session using the same connection as requests."""
    async with application.state.sessions() as db:
        yield db
