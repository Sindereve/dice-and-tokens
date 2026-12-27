"""Correlate HTTP requests and expose aggregate Prometheus metrics."""

from http import HTTPStatus
from time import perf_counter
from typing import TYPE_CHECKING
from uuid import uuid4

from fastapi import FastAPI, Request, Response
from loguru import logger
from prometheus_client import (
    CONTENT_TYPE_LATEST,
    CollectorRegistry,
    Counter,
    Histogram,
    generate_latest,
)
from starlette.datastructures import MutableHeaders

if TYPE_CHECKING:
    from starlette.types import ASGIApp, Message, Receive, Scope, Send


class RequestMetrics:
    """Keep metrics local to an application instance."""

    def __init__(self) -> None:
        """Register metrics without request identifiers or user input."""
        self.registry = CollectorRegistry()
        self.requests = Counter(
            'fami_http_requests', 'HTTP requests by status', ['status'], registry=self.registry
        )
        self.duration = Histogram(
            'fami_http_request_duration_seconds', 'HTTP duration', registry=self.registry
        )


class RequestContext:
    """Attach a fresh identifier to each HTTP request and response."""

    def __init__(self, app: ASGIApp, metrics: RequestMetrics) -> None:
        """Share the application registry with the metrics endpoint."""
        self.app = app
        self.metrics = metrics

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        """Record completion without logging URLs, headers or payloads."""
        if scope['type'] != 'http':
            await self.app(scope, receive, send)
            return

        request_id = str(uuid4())
        scope.setdefault('state', {})['request_id'] = request_id
        status = HTTPStatus.INTERNAL_SERVER_ERROR.value
        start = perf_counter()

        async def send_response(message: Message) -> None:
            nonlocal status
            if message['type'] == 'http.response.start':
                status = message['status']
                MutableHeaders(scope=message)['X-Request-ID'] = request_id
            await send(message)

        with logger.contextualize(request_id=request_id):
            error_type = None
            try:
                await self.app(scope, receive, send_response)
            except Exception as exc:
                error_type = type(exc).__name__
                raise
            finally:
                elapsed = perf_counter() - start
                self.metrics.requests.labels(str(status)).inc()
                self.metrics.duration.observe(elapsed)
                level = (
                    'ERROR' if error_type or status >= HTTPStatus.INTERNAL_SERVER_ERROR else 'INFO'
                )
                logger.bind(
                    route=getattr(scope.get('route'), 'path', None),
                    status=status,
                    duration_ms=elapsed * 1000,
                    error_type=error_type,
                ).log(level, 'HTTP request finished')


def install_http_observability(app: FastAPI) -> None:
    """Install request instrumentation and internal endpoints."""
    metrics = RequestMetrics()
    app.add_middleware(RequestContext, metrics=metrics)

    @app.get('/metrics', include_in_schema=False)
    async def scrape() -> Response:
        return Response(generate_latest(metrics.registry), media_type=CONTENT_TYPE_LATEST)

    @app.exception_handler(Exception)
    async def server_error(request: Request, _exc: Exception) -> Response:
        return Response(
            'Internal Server Error',
            status_code=HTTPStatus.INTERNAL_SERVER_ERROR,
            media_type='text/plain',
            headers={'X-Request-ID': request.state.request_id},
        )
