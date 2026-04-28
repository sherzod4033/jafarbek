#!/usr/bin/env sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)"

"$ROOT_DIR/scripts/dev/down.sh" -v
"$ROOT_DIR/scripts/dev/up.sh" db
"$ROOT_DIR/scripts/dev/migrate.sh"
"$ROOT_DIR/scripts/dev/seed.sh"
