"""Tests for the health endpoint."""

from http import HTTPStatus

from fastapi.testclient import TestClient

from main import app


def test_health() -> None:
    """Report a healthy service."""
    client = TestClient(app)
    response = client.get('/health')
    assert response.status_code == HTTPStatus.OK
    assert response.json() == {'status': 'ok', 'service': 'fami-backend'}
