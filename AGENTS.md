# Agent instructions

Lint, types, tests and git hooks enforce most house rules; `pnpm check` is the gate and CI also runs
`pnpm build`. This file holds only what no check can decide. Setup and architecture are in
`README.md` (Spanish); work is in `docs/tareas.md`; names, states, contracts and error codes are in
`docs/especificacion.md`.

## The task

- You work for the member whose clone this is (`git config --get fesa.member`; if unset, ask and run
  `pnpm bootstrap <member>`). Do only that member's cards in `docs/tareas.md`.
- Read the card's **Para el agente** block and the spec sections it cites. If a dependency on
  **Depende de** is not in `main`, say so and stop unless the card says how to continue.
- Build exactly the files, names and behaviour the card and spec give. Never invent a name, state,
  permission or error code; ask. Where code contradicts the spec, follow the code and say so.
- `ownership.json` decides who changes each path. A change you need outside your paths is a note for
  its owner, not an edit. Never edit lint, type, hook or test settings to get past a check.

## Judgement the checks cannot make

- **Access.** Every server function or API route that reads or writes private data takes
  `authenticated` or `withRole(...)` (`src/middleware/auth.ts`) and acts as `context.user`; never
  take the user or role from the input. A page guard (`beforeLoad`) is navigation, not protection.
- **Data.** Follow the catalogue's shape (`src/routes/_site/catalog.tsx`, `src/features/catalog/`,
  `src/server/catalog/`): Zod schema, thin server function, repository, query options, loader,
  `useSuspenseQuery`. The URL holds shareable state. Return only the columns a screen needs.
- **Writes that must agree** go in one transaction. Rules that must always hold are database
  constraints. Change `src/server/db/schema.ts`, then `pnpm db:generate`.
- **Logging.** Never log passwords, tokens, cookies or customer personal data; log ids.
- **UI.** Spanish user text lives in `messages/es.json` (formal "usted"). Web uses shadcn/ui and theme
  tokens; the app uses native components first, then `mobile/src/components/ui`. Crimson is only
  for the primary action, focus and links (`DESIGN.md`). Every screen has loading, empty, error and
  full states, and works in light, dark, on a phone and with the keyboard.
- **Tests.** New logic comes with tests of observable behaviour; database behaviour is tested
  against real Postgres (`*.db.test.ts`), not a mock.
- **Size.** The smallest change that completes the card. No speculative abstraction, no unused
  export, no comment that narrates what the code says.
- **Dependencies.** Prefer what is installed; read the current docs before adding one.
- **Scope.** Never deploy, touch a remote host or production data, use real credentials, or commit
  secrets or real FESA data. Commits are authored by the human owner (`Assisted-by:` for tools).

## Done

The card's acceptance criteria hold, `pnpm check` and `pnpm build` pass, and you used the change in
the running app. Report in Spanish: what changed, the real `pnpm check` output, deviations from the
card, and changes you need from other owners. Never report as verified something you did not run.
