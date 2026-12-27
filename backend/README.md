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

## API

The service exposes `GET /health`. Add application endpoints under `/api/v1`
in `src/api/v1/`.

## Running the server

### Development

The service reads `SERVER_HOST`, `SERVER_PORT` and `LOG_LEVEL` from `.env`
(or the environment). Start it with auto-reload enabled:

```bash
uv run python dev.py
```

`dev.py` always runs a single process with reload enabled; use it only for
local development.

### Production

Run uvicorn directly with the required host, port and number of workers:

```bash
uv run uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

## Docker

The `Dockerfile` builds a production image: multi-stage, dependencies
installed from `uv.lock`, and the service runs as a non-root user.

Build and run from the repository root:

```bash
docker build -t fami-backend ./backend
docker run --rm -p 8000:8000 fami-backend
```

Or use Compose, which also persists logs in a named volume:

```bash
cp backend/.env.example backend/.env   # app settings
cp .env.example .env                   # compose settings
docker compose up --build
docker compose logs -f backend
docker compose down
```

Environment is configured in two places:

- `backend/.env` (application settings) is passed into the container via
  Compose `env_file`.
- The root `.env` is used only by Compose for `${BACKEND_PORT}` and
  `${IMAGE_TAG}` substitution.

Values under `environment:` in `docker-compose.yml` take precedence over
`env_file`, and the image defaults are used when neither is set. As a result,
`SERVER_HOST=0.0.0.0` and `SERVER_PORT=8000` are always pinned inside the
container. The API listens on port `8000` inside the container; change the
published host port with `BACKEND_PORT` (for example,
`BACKEND_PORT=8080 docker compose up`), not with `SERVER_PORT`.

Inspect the final configuration with `docker compose config`.

Uvicorn starts with a single worker. To use more workers, override the
command in Compose or `docker run`, for example:

```bash
docker run --rm -p 8000:8000 fami-backend \
  uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

## Code quality checks

Configured via `pre-commit`, runs automatically on `git commit`.
Manual run across all files:

```bash
cd ..
backend/.venv/bin/pre-commit run --config backend/.pre-commit-config.yaml --all-files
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
