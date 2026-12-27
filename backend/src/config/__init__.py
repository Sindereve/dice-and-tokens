"""Application configuration.

Settings are loaded from environment variables and an optional `.env` file
via pydantic-settings. Use `get_settings()` to obtain the cached `Settings`
instance.
"""

from src.config.config import get_settings

__all__ = ['get_settings']
