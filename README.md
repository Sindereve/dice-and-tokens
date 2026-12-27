# fami

fami — мобильное приложение для двоих. В первых версиях помогаем парню и девушке,
которые встречаются, придумывать свидания, договариваться о встречах
и помнить важные для них даты.

- Сохранить место или идею, пока она не потерялась в переписке.
- Предложить время встречи и вместе выбрать подходящий вариант.
- Записать дату знакомства, годовщину или день рождения.
- Спланировать поездку на двоих и собрать нужные ссылки и заметки.

Проект на этапе планирования. Уже есть сервер на FastAPI.
Интерфейс и функции для пары предстоит разработать.

[Концепция и план трёх итераций до первого релиза](docs/fami.md)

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
