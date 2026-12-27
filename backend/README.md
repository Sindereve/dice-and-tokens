# Backend fami

[Стандарты кода backend](../docs/backend-standards.md) · [Правила работы с БД](../docs/database.md) · [REST API](../docs/rest-api.md)
[Стандарты тестирования](../docs/testing.md)

Для локальной разработки нужны Python 3.14, uv, Docker с Compose v2 и curl.
Установите Python командой `uv python install 3.14`. Команды ниже выполняются
из корня репозитория, если явно не указан каталог `backend`.

## Настройки

При первом запуске выполните `cp -n backend/.env.example backend/.env`.
Измените `DB_PASSWORD` до инициализации PostgreSQL. Если файл существовал,
перенесите в него недостающие настройки из примера. Не добавляйте файлы
`.env` и резервные копии в Git.

| Переменная в `backend/.env` | Назначение |
| --- | --- |
| `DB_HOST`, `DB_PORT` | Адрес для локального Python, по умолчанию localhost и 5432 |
| `DB_NAME`, `DB_USER` | База разработки и пользователь, по умолчанию fami |
| `DB_PASSWORD` | Обязательный пароль для локального PostgreSQL |
| `DB_POOL_SIZE`, `DB_MAX_OVERFLOW` | 5 постоянных и до 10 дополнительных соединений на процесс |
| `SERVER_HOST`, `SERVER_PORT` | Адрес и порт локального сервера |
| `LOG_LEVEL`, `LOG_SERIALIZE` | Уровень логов и вывод JSON |
| `ENVIRONMENT` | При `production` или `prod` логи всегда пишутся в JSON независимо от `LOG_SERIALIZE` |

В контейнерах приложение и Alembic используют `postgres:5432`.
В необязательном корневом `.env` задаются `IMAGE_TAG`, `BACKEND_PORT` и
`POSTGRES_PORT`. При изменении порта базы укажите тот же порт в `DB_PORT`
для локального Python. База публикуется только на 127.0.0.1.

PostgreSQL использует начальные имя, пользователя и пароль при первом создании
тома. Изменение файла настроек не меняет пароль в существующей базе.
Примеры команд ниже рассчитаны на пользователя и базу `fami`.

## Запуск

Весь стек запускается одной командой. Сервис `migrate` собирает общий образ
и выполняет `alembic upgrade head`. При ошибке миграции проверьте его логи.

```bash
docker compose config -q
docker compose up --build -d
docker compose ps -a
docker compose logs migrate backend
curl -f http://localhost:8000/health
curl -f http://localhost:8000/ready
curl -f http://localhost:8000/metrics
docker compose exec postgres psql -U fami -d fami
```

`GET /health` проверяет процесс. `GET /ready` выполняет `SELECT 1` с таймаутом
три секунды и возвращает 200 при успехе или 503 при недоступности базы.
`GET /metrics` отдаёт [метрики Prometheus](../docs/observability.md).
Для поиска записи запроса в журнале используйте заголовок ответа `X-Request-ID`.
Для остановки используйте `docker compose down`. Ключ `-v` удаляет тома с данными.

Для разработки с автоматической перезагрузкой запустите только PostgreSQL.
Перед этим остановите контейнер backend, если он занимает порт 8000.

```bash
docker compose up -d --wait postgres
cd backend
uv sync --locked
uv run alembic upgrade head
uv run python dev.py
```

## Миграции

Выполняйте команды в каталоге `backend`. Наследуйте модели от `src.db.base.Base`
и импортируйте модули моделей при загрузке окружения Alembic. Проверьте
сгенерированные операции и обратимость изменений до применения.

```bash
uv run alembic revision --autogenerate -m "describe the change"
uv run alembic upgrade head
uv run alembic current
uv run alembic check
```

Для проверки отката на тестовой базе выполните `DB_NAME=fami_test uv run alembic downgrade -1`
и затем `DB_NAME=fami_test uv run alembic upgrade head`. Откат может удалять данные.

В обработчиках FastAPI используйте `SessionDep`. Сервис управляет транзакцией
через `async with session.begin()`. При закрытии сессии незавершённая транзакция
откатывается.

## Тесты и проверки

Один раз создайте отдельную базу в работающем PostgreSQL.

```bash
docker compose exec postgres createdb -U fami fami_test
```

В каталоге `backend` выполните проверки. Модульным тестам достаточно настроек
без запущенной БД. Интеграционные тесты применяют миграции в `fami_test`
и откатывают транзакцию каждого теста. Имя `fami_test` зарезервировано для тестов.

```bash
uv run ruff check .
uv run ruff format --check .
uv run lint-imports --no-cache
uv run mypy src migrations main.py dev.py tests
uv run pytest tests/unit tests/contract
uv run pytest tests/integration
bash scripts/test-coverage.sh
```

Установка Git-хука описана в [CONTRIBUTING.md](../CONTRIBUTING.md).

## Резервное копирование

[Регламент восстановления](../docs/recovery.md) описывает проверку до выпуска.
Для повторения проверки CI в одноразовом тестовом кластере PostgreSQL 18
с уже применёнными миграциями выполните из каталога `backend` команду
`bash scripts/check-restore.sh`. Клиентам PostgreSQL нужны переменные libpq
`PGHOST`, `PGPORT` и `PGUSER`, доступ к `fami_test` и право создавать базы.
Подключения к `fami_test` на время копирования должны быть закрыты.
Для изолированного контейнера CI используются его локальный сокет и роль fami.

### Ручная проверка через Compose

Для проверки восстановления используйте отдельную новую базу. Выполняйте
команды из корня, сохраняя архив за пределами репозитория.

```bash
umask 077
backup=$(mktemp "$HOME/fami-XXXXXXXX.dump")
docker compose exec -T postgres pg_dump -U fami -Fc fami > "$backup"
docker compose exec postgres createdb -U fami fami_restore
docker compose exec -T postgres pg_restore -U fami --exit-on-error -d fami_restore < "$backup"
docker compose exec postgres psql -U fami -d fami_restore -c 'SELECT * FROM alembic_version'
```

Сравните версию схемы с исходной базой. Для повторной проверки выберите
новое имя базы восстановления.
