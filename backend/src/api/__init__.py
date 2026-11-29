from fastapi import APIRouter

from .healt import router

routers = APIRouter()

routers.include_router(router)

__all__ = ["routers"]
