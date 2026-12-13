"""Dependencies shared by the API routers."""

from http import HTTPStatus
from typing import Annotated

from fastapi import Depends, HTTPException, Request

from src.core.llm import LLMClient, LLMConnectionStore


def get_store(request: Request) -> LLMConnectionStore:
    """Return the application-wide LLM connection store."""
    store: LLMConnectionStore = request.app.state.llm_store
    return store


StoreDep = Annotated[LLMConnectionStore, Depends(get_store)]


def get_client(store: StoreDep) -> LLMClient:
    """Return the LLM client or answer 503 when no connection is saved."""
    client = store.client()
    if client is None:
        raise HTTPException(
            status_code=HTTPStatus.SERVICE_UNAVAILABLE,
            detail='LLM is not configured: save a connection in the LLM settings',
        )
    return client


ClientDep = Annotated[LLMClient, Depends(get_client)]
