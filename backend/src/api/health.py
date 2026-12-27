"""Health check endpoint."""

import asyncio

from fastapi import APIRouter, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from src.db.session import SessionDep

router = APIRouter(tags=['health'])


@router.get('/health')
async def health() -> dict[str, str]:
    """Return the service health status."""
    return {'status': 'ok', 'service': 'fami-backend'}


@router.get('/ready', responses={503: {'description': 'Database unavailable'}})
async def ready(
    session: SessionDep,
) -> dict[str, str]:
    """Check that the application can query PostgreSQL."""
    try:
        async with asyncio.timeout(3):
            await session.execute(text('SELECT 1'))
    except TimeoutError, SQLAlchemyError, OSError:
        raise HTTPException(status_code=503, detail='Database unavailable') from None
    return {'status': 'ready'}
