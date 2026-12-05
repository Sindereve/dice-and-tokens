"""ASGI entry point for the backend service."""

from src.app import create_app

app = create_app()
