"""HTTP routes of the LLM endpoints."""

from http import HTTPStatus

from fastapi import APIRouter, HTTPException
from loguru import logger

# FastAPI resolves these dependency aliases at runtime.
from src.api.deps import ClientDep, StoreDep  # noqa: TC001
from src.core.llm import LLMConnection, LLMError

from . import service
from .schemas import (
    LLMSettingsResponse,
    LLMSettingsUpdate,
    SayRequest,
    SayResponse,
)

router = APIRouter(prefix='/llm', tags=['llm'])


def _settings_response(connection: LLMConnection | None) -> LLMSettingsResponse:
    if connection is None:
        return LLMSettingsResponse(configured=False, base_url=None, model=None)
    return LLMSettingsResponse(
        configured=True, base_url=connection.base_url, model=connection.model
    )


@router.get('/settings')
def read_settings(store: StoreDep) -> LLMSettingsResponse:
    """Show the saved LLM connection."""
    return _settings_response(service.get_connection(store))


@router.put('/settings')
def update_settings(update: LLMSettingsUpdate, store: StoreDep) -> LLMSettingsResponse:
    """Save a new LLM connection and start using it."""
    try:
        connection = service.save_connection(
            store,
            base_url=str(update.base_url),
            model=update.model,
            api_key=update.api_key,
        )
    except service.APIKeyRequiredError as exc:
        raise HTTPException(
            status_code=HTTPStatus.UNPROCESSABLE_ENTITY,
            detail='api_key is required for a new base_url',
        ) from exc
    return _settings_response(connection)


@router.delete('/settings')
def reset_settings(store: StoreDep) -> LLMSettingsResponse:
    """Drop the saved connection."""
    service.reset_connection(store)
    return _settings_response(service.get_connection(store))


@router.post('/say')
async def say(request: SayRequest, client: ClientDep) -> SayResponse:
    """Send a message to the LLM and return its reply."""
    try:
        reply = await service.say(client, request.message)
    except LLMError as exc:
        logger.exception('LLM request failed')
        raise HTTPException(
            status_code=HTTPStatus.BAD_GATEWAY, detail='LLM request failed'
        ) from exc
    return SayResponse(reply=reply)
