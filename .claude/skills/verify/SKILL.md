---

name: verify
description: Check a change in FESA by really running it — local Postgres and media bucket, the seeded users, the dev server — then drive the part that changed as the right role, try what should be refused, and show the output or a screenshot. Use before reporting a task done or opening a PR.
---

# Verify a change in FESA

Works from a fresh clone, without a screen, with the seeded test data only. Never point it at a
real database or real credentials.

## Start

```sh
cp -n .env.example .env
pnpm install --frozen-lockfile
bash scripts/check.sh          # starts Postgres (5437) and the bucket (9037), migrates and seeds
pnpm dev > /tmp/fesa-dev.log 2>&1 &   # http://localhost:3000
```

On the VPS, `scripts/check.sh` runs the containers as `fesa-check` because production uses the
compose project `fesa`. Run `pnpm db:up` there only through `scripts/check.sh`.

Seeded users, all with the password `fesa-demo-2026`: `admin@fesa.test`, `ventas@fesa.test`,
`cliente@fesa.test`.

## Drive the change

- A page: sign in as the role that should see it (headless Chrome or Playwright, as in `e2e/`),
  open the route, and save a screenshot in light and dark at phone width.
- A server function or API route: call it signed in as the right role and show the response, then
  call it as a role that must be refused and show the refusal.
- A schema change: run `pnpm db:generate` and `pnpm db:migrate` on the local database, and show the
  table with `docker compose exec db psql -U fesa -d fesa -c "\d <table>"`.
- The mobile app: run `pnpm -F @fesa/mobile typecheck`; driving Expo needs a device, so say so.

## Every time

1. Go through the part that changed, from the outside, as the role it is for.
2. Try one thing that should fail (another role, missing field, invalid input) and show the error.
3. Paste the commands and output, or attach the screenshot, in the report.
4. Stop the dev server you started.
