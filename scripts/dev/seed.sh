#!/usr/bin/env sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)"
COMPOSE_FILE="$ROOT_DIR/infra/docker/docker-compose.yml"
ENV_FILE="$ROOT_DIR/infra/docker/.env"

docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" run --rm backend python -m app.database.seeds.seed_mvp
