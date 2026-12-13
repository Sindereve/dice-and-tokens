"""Version 1 of the HTTP API."""

from fastapi import APIRouter

from .llm import router as llm_router

router = APIRouter(prefix='/v1')

router.include_router(llm_router)

__all__ = ['router']
