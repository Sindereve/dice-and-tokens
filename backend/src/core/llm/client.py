"""Plain LLM client: one message in, one reply out."""

from __future__ import annotations

from typing import TYPE_CHECKING

from pydantic_ai import Agent
from pydantic_ai.exceptions import AgentRunError

if TYPE_CHECKING:
    from pydantic_ai.models import Model


class LLMError(Exception):
    """The LLM provider could not produce a reply."""


class LLMClient:
    """Talk to the LLM with no instructions, history or tools."""

    def __init__(self, model: Model) -> None:
        """Bind the client to `model`."""
        self._agent: Agent[None, str] = Agent(model)

    async def say(self, message: str) -> str:
        """Send `message` and return the reply text."""
        try:
            result = await self._agent.run(message)
        except AgentRunError as exc:
            msg = 'LLM request failed'
            raise LLMError(msg) from exc
        return result.output
