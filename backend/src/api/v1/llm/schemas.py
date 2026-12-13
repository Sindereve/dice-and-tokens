"""Schemas of the LLM endpoints."""

from pydantic import BaseModel, Field, HttpUrl, SecretStr

MAX_MESSAGE_LENGTH = 4000


class LLMSettingsUpdate(BaseModel):
    """New LLM connection."""

    base_url: HttpUrl
    model: str = Field(min_length=1, max_length=200)
    api_key: SecretStr | None = Field(
        default=None,
        min_length=1,
        max_length=500,
        description='Omit to keep the stored key; required for a new base_url',
    )


class LLMSettingsResponse(BaseModel):
    """Saved LLM connection; the API key itself is never returned."""

    configured: bool
    base_url: str | None
    model: str | None


class SayRequest(BaseModel):
    """Message for the LLM."""

    message: str = Field(min_length=1, max_length=MAX_MESSAGE_LENGTH)


class SayResponse(BaseModel):
    """Reply from the LLM."""

    reply: str
