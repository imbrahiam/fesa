---

name: add-server-function
description: Add or change backend behaviour - a server function, an API route, a business rule, authorization, logging or error handling. Use for anything under src/server, src/middleware, *.functions.ts or *.schema.ts.
---

# Add a server function

Reference: `src/features/catalog/catalog.functions.ts` calling
`src/server/catalog/catalog.repository.ts`.

## Layers

1. **Schema** (`<feature>.schema.ts`): the Zod schema of the input and the exported result types.
   Shared with the UI, so it imports nothing from `src/server`.
2. **Server function** (`<feature>.functions.ts`): thin. `createServerFn({ method })`, then
   `.validator(schema)`, then `.handler` that calls one function in `src/server`. `GET` for reads,
   `POST` for anything that changes data.
3. **Service or repository** (`src/server/<feature>/`): the rules and the queries. Plain functions
   that take validated input and return plain serialisable data. This is what tests exercise.

Use a server route (`src/routes/api/...`) only for callers that are not this app: health checks,
webhooks, file downloads.

## Rules

- **Never trust the client.** Validate every input on the server even when the form validated it.
  Take the acting user and role from the session, never from the input.
- **Authorize in the server function or in middleware**, per action and per record: a customer reads
  only their own requests. Hiding a button is not authorization. Private functions start with
  `.middleware([authenticated])` or `.middleware([withRole('sales', 'admin')])` from
  `src/middleware/auth.ts`, then read `context.user` in the handler:

  ```ts
  export const listMyRequests = createServerFn({ method: 'GET' })
    .middleware([authenticated])
    .validator(requestSearchSchema)
    .handler(({ data, context }) => findRequests({ ...data, customerUserId: context.user.id }));
  ```
- **Errors.** Whatever a server function throws unexpectedly is logged and reaches the browser as a
  generic error (`src/middleware/safe-errors.ts`), so never rely on an error message to inform the
  user. An outcome the user must read (out of stock, invalid transition) is returned as data.
- **Return shapes, not rows.** Select the columns the screen needs. Never return password hashes,
  internal notes, or another customer's data.
- **Several writes that must agree go in one transaction** (`db.transaction`). A status change and
  its history row are one transaction.
- **Expected failures are part of the contract.** "Not found", "not allowed", "invalid transition"
  are thrown as typed errors the UI can tell apart, with a Spanish message chosen in the UI from a
  code, not written in the server. Unexpected failures are thrown as they are; the request logger
  records them.

## Logging

- Use `context.log` inside a request (it carries the request id) or `logger` from
  `src/server/logger.ts` elsewhere. Never `console.*`.
- `log.info({ requestId: id, from, to }, 'request status changed')`: an object of fields, then a
  short fixed message. No string interpolation of data into the message.
- Log decisions and state changes at `info`, recoverable oddities at `warn`, failures at `error`
  with `{ err }`. Do not log per row, and do not log what the request logger already logs.
- Never log passwords, tokens, cookies, or customer personal data. Log ids.

## Tests

Colocate `<name>.test.ts`. Rules are tested as plain functions. Queries are tested against the real
local Postgres, inside a transaction that rolls back. Cover: the allowed case, each refusal, and the
edge of each limit.
