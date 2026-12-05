"""Observability setup for the application.

Currently configures logging; metrics and tracing belong here as the service
grows.
"""

from .logging import setup_logging

__all__ = ['setup_logging']
