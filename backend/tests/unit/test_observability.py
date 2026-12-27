"""HTTP correlation, privacy and metric isolation tests."""

from http import HTTPStatus
from uuid import UUID

from fastapi.testclient import TestClient
from loguru import logger

from src.app import create_app


def test_request_correlation() -> None:
    """Issue fresh identifiers and correlate even unhandled errors without leaking input."""
    app = create_app()

    @app.get('/failure')
    async def fail() -> None:
        msg = 'private-error-text'
        raise RuntimeError(msg)

    with TestClient(app, raise_server_exceptions=False) as client:
        records: list[str] = []
        sink = logger.add(records.append, format='{message} {extra}')
        try:
            first = client.get('/health?note=private-query', headers={'X-Request-ID': 'client-id'})
            second = client.get('/failure')
        finally:
            logger.remove(sink)
    assert second.status_code == HTTPStatus.INTERNAL_SERVER_ERROR
    ids = {UUID(response.headers['X-Request-ID']) for response in (first, second)}
    assert first.headers['X-Request-ID'] != second.headers['X-Request-ID']
    for request_id in ids:
        assert sum(str(request_id) in entry for entry in records) == 1
    assert 'RuntimeError' in ''.join(records)
    assert 'private-' not in ''.join(records)
    assert 'private-' not in second.text


def test_metrics() -> None:
    """Expose aggregate measurements without per-request labels or shared counters."""
    client = TestClient(create_app())
    response = client.get('/health')
    metrics = client.get('/metrics')
    assert metrics.status_code == HTTPStatus.OK
    assert metrics.headers['content-type'].startswith('text/plain')
    sample = 'fami_http_requests_total{status="200"} 1.0'
    assert sample in metrics.text
    assert 'fami_http_request_duration_seconds_count 1.0' in metrics.text
    assert response.headers['X-Request-ID'] not in metrics.text
    assert sample not in TestClient(create_app()).get('/metrics').text
