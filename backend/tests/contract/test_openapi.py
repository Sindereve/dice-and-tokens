"""Check the published OpenAPI contract against the reviewed snapshot."""

import json
from pathlib import Path

from fastapi import FastAPI

from src.app import create_app

SNAPSHOT = Path(__file__).resolve().parents[2] / 'openapi.json'


def render_contract(app: FastAPI) -> str:
    """Keep environment-specific service metadata out of the contract."""
    app.title = 'fami Backend'
    app.version = '-'
    return json.dumps(app.openapi(), indent=2, ensure_ascii=False, sort_keys=True) + '\n'


def test_openapi_contract() -> None:
    """Require an explicit snapshot update for any published schema change."""
    assert render_contract(create_app()) == SNAPSHOT.read_text(encoding='utf-8')


if __name__ == '__main__':
    SNAPSHOT.write_text(render_contract(create_app()), encoding='utf-8')
