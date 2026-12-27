"""Test the application against a real PostgreSQL database."""

from http import HTTPStatus
from typing import TYPE_CHECKING

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import text

if TYPE_CHECKING:
    from fastapi import FastAPI
    from sqlalchemy.ext.asyncio import AsyncSession


@pytest.mark.asyncio
async def test_readiness(application: FastAPI, session: AsyncSession) -> None:
    """Check HTTP readiness, database isolation and migration state."""
    assert await session.scalar(text('SELECT current_database()')) == 'fami_test'
    assert await session.scalar(text('SELECT version_num FROM alembic_version'))
    await session.commit()
    async with AsyncClient(
        transport=ASGITransport(app=application), base_url='http://test'
    ) as client:
        response = await client.get('/ready')
        assert response.status_code == HTTPStatus.OK
        assert response.json() == {'status': 'ready'}
