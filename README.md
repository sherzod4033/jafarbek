## Запуск

1. Запустите стек одной командой:
   - `./scripts/dev/up.sh`
   - Скрипт автоматически создаст `infra/docker/.env`, `backend/.env`, `frontend/.env` из `.env.example`, если файлов еще нет.
2. Полезные команды:
   - Логи: `./scripts/dev/logs.sh`
   - Остановить: `./scripts/dev/down.sh`
   - Тесты backend в контейнере: `docker compose -f infra/docker/docker-compose.yml exec backend python -m pytest -q`
   - Миграции: `./scripts/dev/migrate.sh`
   - Сиды: `./scripts/dev/seed.sh`
   - Полный сброс БД: `./scripts/dev/reset-db.sh`
