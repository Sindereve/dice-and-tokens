"""HTTP API package."""

from fastapi import APIRouter

from .health import router

routers = APIRouter()

routers.include_router(router)

__all__ = ['routers']
