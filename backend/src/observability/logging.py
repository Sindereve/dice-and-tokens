"""Logging configuration and standard-library interception."""

from __future__ import annotations

import logging
import os
import sys
from pathlib import Path
from typing import TYPE_CHECKING

from loguru import logger

if TYPE_CHECKING:
    from types import FrameType

    from src.config.config import Settings

_configured_pids: set[int] = set()


class InterceptHandler(logging.Handler):
    """Forward standard library logging records to loguru."""

    def emit(self, record: logging.LogRecord) -> None:
        """Forward a standard library log record to loguru."""
        try:
            level: str | int = logger.level(record.levelname).name
        except ValueError:
            level = record.levelno

        frame: FrameType | None = logging.currentframe()
        depth = 2
        while frame is not None and frame.f_code.co_filename == logging.__file__:
            frame = frame.f_back
            depth += 1

        logger.opt(depth=depth, exception=record.exc_info).log(
            level, record.getMessage()
        )


def setup_logging(settings: Settings) -> None:
    """Configure loguru sinks and intercept standard library loggers.

    Call once per process at startup. Repeated calls in the same process are
    ignored, which makes it safe to invoke from both the entry point and the
    FastAPI lifespan (uvicorn re-imports the app in spawned worker processes).
    """
    pid = os.getpid()
    if pid in _configured_pids:
        return

    logger.remove()

    logger.add(
        sys.stderr,
        level=settings.log.level,
        format=settings.log.format,
        serialize=settings.log.serialize,
        backtrace=settings.debug,
        diagnose=settings.debug,
    )

    if settings.log.file:
        log_file = Path(settings.log.file)
        if not log_file.is_absolute():
            log_file = Path(__file__).resolve().parents[2] / log_file

        logger.add(
            log_file,
            level=settings.log.level,
            format=settings.log.format,
            serialize=settings.log.serialize,
            backtrace=settings.debug,
            diagnose=settings.debug,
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

    _configured_pids.add(pid)
