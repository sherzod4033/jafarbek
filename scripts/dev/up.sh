#!/usr/bin/env sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)"
COMPOSE_FILE="$ROOT_DIR/infra/docker/docker-compose.yml"
ENV_FILE="$ROOT_DIR/infra/docker/.env"

copy_if_missing() {
  src="$1"
  dst="$2"

  if [ ! -f "$dst" ] && [ -f "$src" ]; then
    cp "$src" "$dst"
    echo "Created $dst from template"
  fi
}

copy_if_missing "$ROOT_DIR/infra/docker/.env.example" "$ENV_FILE"
copy_if_missing "$ROOT_DIR/backend/.env.example" "$ROOT_DIR/backend/.env"
copy_if_missing "$ROOT_DIR/frontend/.env.example" "$ROOT_DIR/frontend/.env"

docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" up -d --build "$@"
