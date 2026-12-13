"""LLM connection that can be changed at runtime and survives restarts."""

from __future__ import annotations

import json
import os
import tempfile
from pathlib import Path
from threading import Lock

from loguru import logger
from pydantic import BaseModel, SecretStr, ValidationError

from .client import LLMClient
from .model import build_model

SETTINGS_FILE = Path(__file__).resolve().parents[3] / 'data' / 'llm.json'


class LLMConnection(BaseModel):
    """How to reach an OpenAI-compatible API."""

    base_url: str
    model: str
    api_key: SecretStr


class LLMConnectionStore:
    """LLM connection saved through the API, if any.

    The connection is kept in a JSON file so that it survives restarts and is
    shared by all worker processes; the file is re-read whenever it changes.
    """

    def __init__(self, path: Path = SETTINGS_FILE) -> None:
        """Remember where the connection file lives."""
        self._path = path
        self._lock = Lock()
        self._loaded = False
        self._stamp: tuple[int, int] | None = None
        self._connection: LLMConnection | None = None
        self._client: LLMClient | None = None

    def connection(self) -> LLMConnection | None:
        """Return the saved connection, or `None` when there is none."""
        with self._lock:
            self._refresh()
            return self._connection

    def client(self) -> LLMClient | None:
        """Return a client for the saved connection, if there is one."""
        with self._lock:
            self._refresh()
            return self._client

    def save(self, connection: LLMConnection) -> None:
        """Persist `connection` and start using it."""
        payload = {
            'base_url': connection.base_url,
            'model': connection.model,
            'api_key': connection.api_key.get_secret_value(),
        }
        with self._lock:
            self._path.parent.mkdir(parents=True, exist_ok=True)
            # mkstemp creates the file readable by its owner only, which keeps
            # the API key private; the rename makes the update atomic.
            fd, tmp_name = tempfile.mkstemp(dir=self._path.parent, suffix='.tmp')
            try:
                with os.fdopen(fd, 'w', encoding='utf-8') as file:
                    json.dump(payload, file)
                Path(tmp_name).replace(self._path)
            except BaseException:
                Path(tmp_name).unlink(missing_ok=True)
                raise
            self._refresh()

    def reset(self) -> None:
        """Forget the saved connection."""
        with self._lock:
            self._path.unlink(missing_ok=True)
            self._refresh()

    def _refresh(self) -> None:
        try:
            stat = self._path.stat()
        except FileNotFoundError:
            stamp = None
        else:
            stamp = (stat.st_mtime_ns, stat.st_ino)
        if self._loaded and stamp == self._stamp:
            return

        connection: LLMConnection | None = None
        if stamp is not None:
            try:
                connection = LLMConnection.model_validate_json(
                    self._path.read_text(encoding='utf-8')
                )
            except (OSError, ValidationError) as exc:
                # Never log the file content: it holds the API key.
                logger.error(
                    'Ignoring unreadable LLM settings file {}: {}',
                    self._path,
                    type(exc).__name__,
                )
        self._connection = connection
        self._client = LLMClient(build_model(connection)) if connection else None
        self._stamp = stamp
        self._loaded = True
