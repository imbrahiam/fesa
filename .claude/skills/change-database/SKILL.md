---

name: change-database
description: Change the database - tables, columns, constraints, indexes, enums, migrations or seed data. Use for anything under src/server/db, drizzle/ or scripts/seed.ts.
---

# Change the database

## Steps

1. Edit `src/server/db/schema.ts`. Property names are camelCase; the `snake_case` casing option
   names the columns.
2. `pnpm db:generate`, then **read the SQL** it wrote in `drizzle/`. It is the real change.
3. `pnpm db:migrate`, then `pnpm db:seed` and update `scripts/seed.ts` if the shape changed.
4. Commit the schema and the migration together, in one commit.

Never edit a migration that is already on `main`; write a new one. Never change a database by hand
or with `drizzle-kit push`.

## Modelling rules

- Every table: an identity primary key, `created_at`, and `updated_at` when rows change.
- **A rule that must always hold is a constraint**, not application code: `NOT NULL`, `UNIQUE`,
  foreign keys, `CHECK` (quantities above zero, prices not negative).
- A closed set of values is a `pgEnum` with English values (`in_review`, never `en_revision`).
  Spanish labels belong to `messages/es.json`.
- Money is `numeric(12, 2)`. Timestamps are `timestamp with time zone`.
- **History is append-only.** A status change inserts a history row with who, when and the note; it
  never updates one. A request line stores the price and name as they were when it was created, so
  later catalogue edits do not rewrite the past.
- Deleting business records is a state (`active = false`), not a `DELETE`.
- Index what the screens filter and sort by, and every foreign key. Add the index in the same
  migration as the query that needs it.
- Name constraints and indexes explicitly: `<table>_<columns>_<kind>`.

## Safe migrations

A migration must work while the previous version of the app is still running.

- Adding a `NOT NULL` column needs a default, or three steps: add nullable, backfill, then enforce.
- Renames and drops are two releases: first stop using the column, later remove it.
- State in the PR whether the migration is reversible and what it does to existing rows.

## Data

Seed data is fictional. Never put real FESA customers, prices or documents in the repository.

## Images

A row stores the object key (`products/FER-0001.webp`), never a URL; `mediaUrl()` in
`src/server/storage/media.ts` turns it into an address. A seed product gets its photo by adding
`seed/product-images/<SKU>.webp` (600 x 600, white ground): `pnpm db:seed` uploads it.
