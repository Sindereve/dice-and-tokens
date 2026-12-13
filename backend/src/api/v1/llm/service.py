"""Business logic of the LLM endpoints, independent of HTTP."""

from __future__ import annotations

from typing import TYPE_CHECKING

from loguru import logger

from src.core.llm import LLMClient, LLMConnection, LLMConnectionStore

if TYPE_CHECKING:
    from pydantic import SecretStr


class APIKeyRequiredError(Exception):
    """A new base URL has to come with its own API key."""


def get_connection(store: LLMConnectionStore) -> LLMConnection | None:
    """Return the saved connection, if any."""
    return store.connection()


def save_connection(
    store: LLMConnectionStore,
    *,
    base_url: str,
    model: str,
    api_key: SecretStr | None,
) -> LLMConnection:
    """Save the connection, keeping the stored key when it is omitted."""
    current = store.connection()
    if api_key is None:
        # The stored key must never be sent to an address it was not given for.
        if current is None or base_url.rstrip('/') != current.base_url.rstrip('/'):
            raise APIKeyRequiredError
        api_key = current.api_key
    connection = LLMConnection(base_url=base_url, model=model, api_key=api_key)
    store.save(connection)
    logger.info('LLM connection updated: {} at {}', connection.model, base_url)
    return connection


def reset_connection(store: LLMConnectionStore) -> None:
    """Drop the saved connection."""
    store.reset()
    logger.info('LLM connection removed')


async def say(client: LLMClient, message: str) -> str:
    """Send a message to the LLM and return its reply."""
    return await client.say(message)
