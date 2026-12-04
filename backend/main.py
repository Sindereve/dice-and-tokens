from fastapi import FastAPI

from src.api import routers

app = FastAPI(title="DAT Backend", version="0.1.0")

app.include_router(routers)
