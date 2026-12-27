"""Logging configuration and standard-library interception."""

from __future__ import annotations

import logging
import os
import sys
from datetime import UTC
from pathlib import Path
from typing import TYPE_CHECKING

from loguru import logger

if TYPE_CHECKING:
    from types import FrameType

    from loguru import Record

    from src.config.config import Settings


class InterceptHandler(logging.Handler):
    """Forward standard library logging records to loguru."""

    def __init__(self) -> None:
        """Track the process that installed this handler."""
        super().__init__()
        self.pid = os.getpid()

    def emit(self, record: logging.LogRecord) -> None:
        """Forward a standard library log record to loguru."""
        if record.name in {'uvicorn.access', 'httpx', 'httpx2'}:
            # The request middleware replaces access logs containing raw URLs.
            return
        try:
            level: str | int = logger.level(record.levelname).name
        except ValueError:
            level = record.levelno

        if record.exc_info and record.exc_info[0]:
            logger.bind(
                error_type=record.exc_info[0].__name__, source=record.name, line=record.lineno
            ).log(level, 'Standard logger exception')
            return

        frame: FrameType | None = logging.currentframe()
        depth = 2
        while frame is not None and frame.f_code.co_filename == logging.__file__:
            frame = frame.f_back
            depth += 1

        logger.opt(depth=depth, exception=record.exc_info).log(level, record.getMessage())


def setup_logging(settings: Settings) -> None:
    """Configure loguru sinks and intercept standard library loggers.

    Call once per process at startup. Repeated calls in the same process are
    ignored, which makes it safe to invoke from both the entry point and the
    FastAPI lifespan (uvicorn re-imports the app in spawned worker processes).
    """
    pid = os.getpid()
    if any(
        isinstance(handler, InterceptHandler) and handler.pid == pid
        for handler in logging.getLogger().handlers
    ):
        return

    def enrich(record: Record) -> None:
        record['time'] = record['time'].astimezone(UTC)
        record['extra'].update(
            service=settings.app_name,
            version=settings.app_version,
            environment=settings.environment,
        )

    logger.remove()
    logger.configure(patcher=enrich)

    logger.add(
        sys.stderr,
        level=settings.log.level,
        format=settings.log.format,
        serialize=settings.json_logs,
        backtrace=settings.debug,
        diagnose=False,
    )

    if settings.log.file:
        log_file = Path(settings.log.file)
        if not log_file.is_absolute():
            log_file = Path(__file__).resolve().parents[2] / log_file

        logger.add(
            log_file,
            level=settings.log.level,
            format=settings.log.format,
            serialize=settings.json_logs,
            backtrace=settings.debug,
            diagnose=False,
            rotation=settings.log.rotation,
            retention=settings.log.retention,
            compression=settings.log.compression,
            enqueue=True,
        )

    handlers: list[logging.Handler] = [InterceptHandler()]
    logging.basicConfig(handlers=handlers, level=0, force=True)

    for name in ('uvicorn', 'uvicorn.error', 'uvicorn.access', 'fastapi'):
        stdlib_logger = logging.getLogger(name)
        stdlib_logger.handlers = [InterceptHandler()]
        stdlib_logger.propagate = False
