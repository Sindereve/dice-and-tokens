"""Run the backend locally with auto-reload."""

import uvicorn

from src.config.config import get_settings
from src.observability import setup_logging


def main() -> None:
    """Configure logging and start uvicorn with auto-reload enabled."""
    settings = get_settings()
    setup_logging(settings)

    uvicorn.run(
        'main:app',
        host=settings.server.host,
        port=settings.server.port,
        reload=True,
        log_config=None,
    )


if __name__ == '__main__':
    main()
