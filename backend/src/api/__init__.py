"""HTTP API package."""

from fastapi import APIRouter

from src.api.health import router as health_router
from src.api.v1 import router as v1_router

routers = APIRouter()

# The health probe stays unversioned; everything else lives under /api/v<N>.
routers.include_router(health_router)
routers.include_router(v1_router, prefix='/api')

__all__ = ['routers']
