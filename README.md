# dice-and-tokens

An LLM interaction system for Dungeons & Dragons - narrative generation, NPC dialogue, and rule-aware responses.

## Docker

Build and run the backend with Docker Compose:

```bash
docker compose up --build
```

See [backend/README.md](backend/README.md)
for standalone image usage and configuration.

## Configuration

Compose reads two optional files:

- `backend/.env` — application settings (`LOG_LEVEL`, `LOG_SERIALIZE`, ...);
  copy it from `backend/.env.example`.
- `.env` — Compose-only values (`BACKEND_PORT`, `IMAGE_TAG`); copy it from
  `.env.example`.

Service `environment:` entries override `env_file` values, and image
defaults are the fallback. `SERVER_HOST`/`SERVER_PORT` are pinned inside the
container; use `BACKEND_PORT` to change the published port.

Inspect the resolved configuration with:

```bash
docker compose config
```
