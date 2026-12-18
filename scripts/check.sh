#!/bin/bash
# scripts/check.sh: everything that must pass before a PR. Used by the Claude Stop hook, cloud
# sessions and CI. Works on Ubuntu from a fresh clone; installs and starts only what's missing.
# Stays under about two minutes. CI also runs the ownership check and pnpm build.
set -uo pipefail
cd "$(dirname "$0")/.."

failed=()
step() { # step "name" command...
  local name=$1; shift
  echo "::group::$name"
  if "$@"; then echo "ok: $name"; else echo "FAILED: $name"; failed+=("$name"); fi
  echo "::endgroup::"
}

# Lets the hook be tested without breaking real code: CHECK_SELFTEST_FAIL=1 scripts/check.sh
[ "${CHECK_SELFTEST_FAIL:-}" = "1" ] && step "selftest (forced failure)" false

# Docker Compose names a project after compose.yaml's `name:` or the folder. On the VPS that is often
# the same name as production, and `compose up` would then recreate production's containers. If a
# project with this name is already running from another folder, use "<name>-check" instead.
compose_project() {
  local name
  name=$(docker compose config --format json 2>/dev/null | jq -r '.name // empty') || return 0
  [ -n "$name" ] || return 0
  if docker compose ls --all --format json 2>/dev/null | jq -e --arg n "$name" --arg d "$PWD" \
      '.[] | select(.Name == $n) | select((.ConfigFiles | split(",") | map(startswith($d + "/")) | any) | not)' >/dev/null; then
    export COMPOSE_PROJECT_NAME="$name-check"
    echo "compose project \"$name\" belongs to another folder; using $COMPOSE_PROJECT_NAME"
  fi
}
compose_project

# --- setup: install dependencies only when they're missing or stale ---
[ -f .env ] || cp .env.example .env
if [ ! -d node_modules ] || [ pnpm-lock.yaml -nt node_modules/.modules.yaml ]; then
  step "install" pnpm install --frozen-lockfile
fi

# --- services: Postgres 18 and the media bucket, migrated and seeded (*.db.test.ts need them) ---
step "database" pnpm db:up
step "migrate" pnpm db:migrate
# The seed upserts but re-uploads every photo, so run it only on an empty database.
if ! docker compose exec -T db psql -U fesa -d fesa -tAc 'select 1 from categories limit 1' 2>/dev/null | grep -q 1; then
  step "seed" pnpm db:seed
fi

# --- checks: messages, lint, types (web and mobile) and tests ---
step "pnpm check" pnpm check

if [ ${#failed[@]} -gt 0 ]; then
  printf '\n%d check(s) failed:\n' "${#failed[@]}"
  printf '  - %s\n' "${failed[@]}"
  exit 1
fi
echo; echo "All checks passed."
