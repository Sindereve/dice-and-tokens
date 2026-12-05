# Backend service

FastAPI backend service.

## Requirements

- Python 3.14
- [uv](https://docs.astral.sh/uv/) (package and environment manager)

## Installation

From the `backend/` directory:

```bash
uv sync --locked --all-extras
```

This creates `.venv` and installs all dependencies, including the dev
group (`pytest`, `ruff`, `mypy`, `pre-commit`). The command matches the
one used in CI; `--locked` fails if `uv.lock` is out of date, so run
`uv lock` after changing dependencies.

## Environment variables

Configuration is read from environment variables (and optionally a `.env`
file) by `pydantic-settings` see in `src/config/config.py`. 

Copy the example file and adjust the values:

```bash
cp .env.example .env
```

Logging is configured with [loguru](https://github.com/Delgan/loguru).
Logs always go to stderr and to `src/logs/YYYY-MM-DD.log`.

## Running the server

### Development

The service reads `SERVER_HOST` and `SERVER_PORT` from `.env` or the
environment. Start it with auto-reload enabled:

```bash
uv run python dev.py
```

`dev.py` always runs a single process with reload enabled; use it only for
local development. Environment variables take precedence over values from
`.env`.

### Production

Run uvicorn directly with the required number of workers:

```bash
uv run uvicorn main:app --host <your-host> --port <your-port> --workers z
```

## Code quality checks

Configured via `pre-commit`, runs automatically on `git commit`.
Manual run across all files:

```bash
uv run pre-commit run --all-files
```

Individually:

```bash
uv run ruff check .             # linter
uv run ruff format .            # formatter
uv run mypy src main.py dev.py  # type checking
uv run pytest                   # tests
```

> **Note.** ruff and mypy run in isolated pre-commit environments.
> For mypy, runtime deps (`fastapi`, `uvicorn`, `pydantic-settings`,
> `loguru`) are listed in `additional_dependencies` in
> `.pre-commit-config.yaml` — when adding new runtime dependencies,
> duplicate them there.
