"""Tests for the health endpoint."""

from http import HTTPStatus
from unittest.mock import AsyncMock

from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from main import app
from src.app import create_app
from src.db.session import get_session


def test_health() -> None:
    """Report a healthy service."""
    client = TestClient(app)
    response = client.get('/health')
    assert response.status_code == HTTPStatus.OK
    assert response.json() == {'status': 'ok', 'service': 'fami-backend'}


def test_database_unavailable() -> None:
    """A failed query must not affect liveness or disclose diagnostics."""
    application = create_app()
    session = AsyncMock()
    session.execute.side_effect = OperationalError('private', {}, Exception('private'))
    application.dependency_overrides[get_session] = lambda: session
    with TestClient(application) as client:
        response = client.get('/ready')
        assert response.status_code == HTTPStatus.SERVICE_UNAVAILABLE
        assert response.json() == {'detail': 'Database unavailable'}
        assert client.get('/health').status_code == HTTPStatus.OK
