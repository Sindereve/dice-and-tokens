"""Logging policy tests."""

import logging
from unittest.mock import patch

import pytest

from src.config.config import Settings
from src.observability.logging import InterceptHandler


@pytest.mark.parametrize(
    ('environment', 'serialize', 'expected'),
    [
        ('production', 'false', True),
        ('PROD', 'false', True),
        ('development', 'false', False),
        ('development', 'true', True),
    ],
)
def test_json_logs(
    monkeypatch: pytest.MonkeyPatch, environment: str, serialize: str, *, expected: bool
) -> None:
    """Enforce production JSON while preserving local preferences."""
    monkeypatch.setenv('ENVIRONMENT', environment)
    monkeypatch.setenv('LOG_SERIALIZE', serialize)
    assert Settings().json_logs is expected


def test_custom_log_level() -> None:
    """Preserve numeric severity and formatted message for unknown levels."""
    record = logging.LogRecord('test', 35, __file__, 1, 'Item %s', ('saved',), None)
    with patch('src.observability.logging.logger.opt') as options:
        InterceptHandler().emit(record)
    options.return_value.log.assert_called_once_with(record.levelno, 'Item saved')
