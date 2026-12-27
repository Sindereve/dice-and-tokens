"""FastAPI application factory."""

from __future__ import annotations

from contextlib import asynccontextmanager
from typing import TYPE_CHECKING

from fastapi import FastAPI
from loguru import logger
from sqlalchemy.ext.asyncio import async_sessionmaker

from src.api import routers
from src.config import get_settings
from src.db.engine import create_engine
from src.observability import setup_logging
from src.observability.http import install_http_observability

if TYPE_CHECKING:
    from collections.abc import AsyncGenerator

    from src.config.config import Settings


def create_app(settings: Settings | None = None) -> FastAPI:
    """Build and configure the FastAPI application."""
    app_settings = settings or get_settings()

    @asynccontextmanager
    async def lifespan(_: FastAPI) -> AsyncGenerator[None]:
        """Configure logging and log application startup and shutdown."""
        setup_logging(app_settings)
        logger.info(
            'Starting {} v{} ({})',
            app_settings.app_name,
            app_settings.app_version,
            app_settings.environment,
        )
        engine = create_engine(app_settings.db)
        app.state.sessions = async_sessionmaker(engine, expire_on_commit=False)
        try:
            yield
        finally:
            await engine.dispose()
            logger.info('Stopping {}', app_settings.app_name)

    app = FastAPI(
        title=app_settings.app_name,
        version=app_settings.app_version,
        lifespan=lifespan,
    )
    install_http_observability(app)
    app.include_router(routers)
    return app
