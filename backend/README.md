# Backend service

FastAPI backend service.

## Requirements

- Python 3.14
- [uv](https://docs.astral.sh/uv/) (package and environment manager)

## Installation

From the `backend/` directory:

```bash
uv sync --all-groups
```

This creates `.venv` and installs all dependencies, including the dev
group (`pytest`, `ruff`, `mypy`, `pre-commit`).

## Environment variables

Configuration is read from environment variables (and optionally a `.env`
file). Copy the example file and fill in the
values:

```bash
cp .env.example .env
```

## Running the server

For development (auto-reload on code changes):

```bash
uv run fastapi dev main.py
```

The server will be available at <http://127.0.0.1:8000>,
and the docs at <http://127.0.0.1:8000/docs>.

For production (no auto-reload):

```bash
uv run uvicorn main:app --host 0.0.0.0 --port 8000
```

## Code quality checks

Configured via `pre-commit`, runs automatically on `git commit`.
Manual run across all files:

```bash
uv run pre-commit run --all-files
```

Individually:

```bash
uv run ruff check .        # linter
uv run ruff format .       # formatter
uv run mypy src main.py    # type checking
uv run pytest              # tests
```

> **Note.** ruff and mypy run in isolated pre-commit environments.
> For mypy, runtime deps (`fastapi`, `uvicorn`) are listed in
> `additional_dependencies` in `.pre-commit-config.yaml` — when adding
> new runtime dependencies, duplicate them there.
