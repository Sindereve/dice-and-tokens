"""Model construction from an LLM connection."""

from __future__ import annotations

from typing import TYPE_CHECKING

from pydantic_ai.models.openai import OpenAIChatModel
from pydantic_ai.providers.openai import OpenAIProvider

if TYPE_CHECKING:
    from pydantic_ai.models import Model

    from .connection import LLMConnection


def build_model(connection: LLMConnection) -> Model:
    """Return the model for `connection`."""
    provider = OpenAIProvider(
        base_url=connection.base_url,
        api_key=connection.api_key.get_secret_value(),
    )
    return OpenAIChatModel(connection.model, provider=provider)
