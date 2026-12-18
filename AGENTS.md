# Agent instructions

These rules bind every AI agent and every person working in this repository. Read this file fully
before the first change. `README.md` describes the architecture (Spanish); `docs/tareas.md` holds
the assigned work (Spanish); `docs/especificacion.md` holds the technical spec every task builds
against: roles, request states, API contracts, file and function names, and test conventions.

## Starting a task

1. Find the task's card in `docs/tareas.md` by its ID (for example `EN-04`) and check that it is
   assigned to this clone's member (`git config --get fesa.member`).
2. Read its **Para el agente** block and every `especificacion.md` section it cites (§2, §4…), then
   the skill for the task (table below).
3. Check **Depende de**: if a dependency is not in `main`, say so and stop, unless the card says how
   to proceed without it.
4. Build exactly the files, names and behaviour the card and the spec give. Where they do not
   decide something, ask the person; never invent a name, a state, a permission or an error code.
   Where the code already contradicts the spec, follow the code and say so in the PR so the lead
   updates the spec.

You work **for one team member**: the person whose clone you are running in. You do that person's
assigned work, in that person's area, under that person's name. Nothing else.

## Setup

Required programs. Install whatever is missing before anything else, and say what you installed.

| Program             | Version    | macOS                                              | Windows                        | Linux                            |
| ------------------- | ---------- | -------------------------------------------------- | ------------------------------ | -------------------------------- |
| Git                 | any recent | `brew install git`                                 | `winget install Git.Git`       | package manager                  |
| Node.js             | 26.x       | `brew install node@26`                             | `winget install OpenJS.NodeJS` | [nodejs.org](https://nodejs.org) |
| pnpm                | 12.x       | `npm install -g pnpm@12`                           | same                           | same                             |
| Docker with Compose | running    | [OrbStack](https://orbstack.dev) or Docker Desktop | Docker Desktop                 | Docker Engine                    |
| GitHub CLI          | any recent | `brew install gh`                                  | `winget install GitHub.cli`    | package manager                  |

Then, once per clone:

```sh
git config user.name "Full Name"                      # the human owner, never a tool
git config user.email "email of their GitHub account"
pnpm install
pnpm bootstrap <brahiam|enderson|oliver|luis>         # who this clone belongs to
pnpm dev                                              # http://localhost:3000
```

For the mobile app (`mobile/`), install **Expo Go** on a phone from the App Store or Google Play, or
use an Android emulator or the iOS Simulator. Then run `pnpm dev --host` and
`pnpm -F @fesa/mobile start` and scan the QR code. Phone and computer must share the Wi-Fi.

`pnpm bootstrap` checks the toolchain, records the member, installs the git hooks, and starts a
migrated, seeded Postgres on port 5437 plus an S3-compatible media bucket on port 9037. The seed
uploads every photo in `seed/product-images` to that bucket, so no one copies images by hand. Ask the person which member they are; never guess.

The seed creates one local user per role, all with the password `fesa-demo-2026`:
`admin@fesa.test`, `ventas@fesa.test`, `cliente@fesa.test`. They exist only in a local database.

## Commands

| Command                      | Use                                                         |
| ---------------------------- | ----------------------------------------------------------- |
| `pnpm dev`                   | Dev server with HMR. Add `--host` so a phone can reach it.  |
| `pnpm -F @fesa/mobile start` | Expo dev server for the mobile app (Expo Go, QR code).      |
| `pnpm check`                 | Messages, lint, types (web and mobile) and tests. The gate. |
| `bash scripts/check.sh`      | Starts the database, then runs `pnpm check`. What CI runs.  |
| `pnpm fix`                   | Apply formatting and safe lint fixes.                       |
| `pnpm test`                  | Tests in watch mode.                                        |
| `pnpm build` / `pnpm start`  | Production build and run it.                                |
| `pnpm db:up`                 | Start local Postgres and the media bucket.                  |
| `pnpm db:generate`           | Write a migration from schema changes.                      |
| `pnpm db:migrate`            | Apply migrations.                                           |
| `pnpm db:seed`               | Load fictional data and upload the product photos.          |

Do not add scripts for things a tool already does in one command.

## Ownership

`ownership.json` maps every path to one member. A pre-commit hook and CI enforce it.

| Member           | Area                 | Paths                                                                                                                                                  |
| ---------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `brahiam` (lead) | Frontend, repository | `mobile/` (except `.maestro`), `src/routes`, `src/components`, `src/features/*/components`, `*.queries.ts`, `src/lib`, `src/styles`, root config, docs |
| `enderson`       | Backend              | `src/server` (except `db`), `src/middleware`, `src/start.ts`, `src/routes/api`, `*.functions.ts`, `*.schema.ts`                                        |
| `oliver`         | Database             | `src/server/db`, `drizzle`, `drizzle.config.ts`, `scripts/seed.ts`, `seed`                                                                             |
| `luis`           | Quality and delivery | `e2e`, `mobile/.maestro`, `.github/workflows`, `Dockerfile`, `compose.yaml`, `docker`, `docs/testing`                                                  |
| everyone         | Shared               | `messages`, test files (`*.test.*`), `package.json`, `pnpm-lock.yaml`, `src/routeTree.gen.ts`                                                          |

1. Do only tasks assigned to your member in `docs/tareas.md`. If asked for something else, say whose
   it is and stop.
2. Never change a path your member does not own. When your task needs such a change, describe the
   exact change in the PR body or to the person, and let its owner make it.
3. Never edit `ownership.json`, `AGENTS.md`, `lefthook.yml`, the scripts in `scripts/`, or lint and
   type settings to get past a check. Only the lead changes those.
4. Never pass `--no-verify`, never skip or weaken a hook, a test, a lint rule or a type.

## Git

- **Identity.** Commits are authored by the human owner, so `git blame` names a teammate. Never set
  `user.name` or `user.email` to a tool, and never add an AI as `Co-authored-by`. To record that a
  tool helped, add the trailer `Assisted-by: <tool>`.
- **Branches.** Always branch from an up-to-date `main`: `<member>/<type>/<slug>`, for example
  `enderson/feat/request-status`. Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`.
  Never commit on `main`. One task, one branch.
- **Commits.** [Conventional Commits](https://www.conventionalcommits.org), in English:
  `type(scope): imperative subject`, lower case, no period, 72 characters at most. Small and
  single-purpose: one commit does one thing and passes `pnpm check`. The body says why, when the
  why is not obvious.
- **Pull requests.** Push your branch and open a PR to `main` with `gh pr create`, filling the
  template in Spanish and closing the board's issue (`Closes #12`). Nothing reaches `main` except
  through a PR with green CI: the pre-push hook refuses a push to `main` from anyone but the lead.
  The lead reviews and merges with a squash. Never merge your own PR, never
  force-push a shared branch, never rewrite `main`.
- Never commit secrets, `.env`, real FESA data, or anything under `private/`.

## Code rules

1. **English only** in code, comments, file names, routes, database names and commit messages.
   **Spanish only** in what a user reads, and that text lives only in `messages/es.json`. No
   Spanish string literal in a component.
2. **Types.** No `any`, no non-null assertion, no cast except at a parsed boundary. Validate every
   input that crosses a boundary (URL, form, server function, environment) with a Zod schema, and
   derive the type from the schema.
3. **Server and client.** Database, logger, environment and secrets live under `src/server` and are
   reached only through a server function or a server route. The build fails if they reach the
   browser. Do not work around that failure; fix the import.
4. **Data.** Read through the pattern in the `add-route` skill: schema, server function, query
   options, loader, `useSuspenseQuery`. No `useEffect` fetching, no ad hoc `fetch`, no data in
   component state that the URL or the query cache should hold.
5. **Access.** Sessions are Better Auth (`src/server/auth/auth.ts`); roles are `customer`, `sales`
   and `admin`. A page is guarded in `beforeLoad` (`requireModule` in
   `src/features/dashboard/navigation.ts`), and every server function that reads or writes private
   data takes `authenticated` or `withRole(...)` from `src/middleware/auth.ts` and uses
   `context.user`. Both are required: the page guard is for navigation, the middleware is the
   protection. Never take the user or the role from the input.
6. **UI.** On the web, only shadcn/ui components and the theme tokens. In `mobile/`, shadcn does
   not apply: use the native component when Expo or React Native has one (tabs, stack headers,
   sheets, pickers, switches, menus, SF Symbols and Material Symbols); otherwise build a custom one
   as a reusable component in `mobile/src/components/ui` (or the feature's `presentation/` when only
   that feature uses it), styled only with the tokens in `mobile/src/core/theme.ts`. Screens compose
   components; they never style one-off controls. No colour
   literal, no custom CSS where a utility exists. Colour, icons and outlines follow `DESIGN.md`:
   crimson only for the primary action, focus and links. Every screen works in light and dark, on a
   phone, and with the keyboard.
7. **Logging.** Server code logs through `src/server/logger.ts` (or `context.log` inside a request),
   as a structured object plus a short message. Never `console.*`. Never log passwords, tokens,
   cookies or customer data.
8. **Database.** Change the schema file, then `pnpm db:generate`. Never hand-edit an applied
   migration, never change the database by hand. Rules that must always hold are constraints.
9. **Dependencies.** Before adding or upgrading one, read its current documentation (Context7 MCP
   is configured in `.mcp.json`, or the official site). Pin the exact version. Justify it in the PR.
   Prefer what is already installed.
10. **Size.** The smallest change that completes the task. No speculative abstraction, no unused
    export, no dead or commented-out code, no TODO without a board issue.
11. **Comments** only for a why that the code cannot say. No narration.
12. **Tests.** New logic comes with tests of its observable behaviour. Database behaviour is tested
    against real Postgres, not a mock.
13. **Scope of action.** Never deploy, never touch a remote host or a production database, never use
    real credentials or send real email.

## Skills

Read the matching skill before the task. They are short and they are the house way.

| Task                                                     | Skill                                         |
| -------------------------------------------------------- | --------------------------------------------- |
| A page, a route, or reading data in the UI               | `.claude/skills/add-route/SKILL.md`           |
| A server function, an API route, business rules, logging | `.claude/skills/add-server-function/SKILL.md` |
| Tables, columns, constraints, migrations, seed           | `.claude/skills/change-database/SKILL.md`     |
| Building or changing any web screen                      | `.claude/skills/build-ui/SKILL.md`            |
| Anything in the Expo app under `mobile/`                 | `.claude/skills/build-mobile-screen/SKILL.md` |
| Finishing: branch, commit, PR, report                    | `.claude/skills/ship-change/SKILL.md`         |

## Done

A task is done when all of these hold: the acceptance criteria on its card are met; `pnpm check`
and `pnpm build` pass; you exercised the change in the running app; the PR is open. Report in
Spanish: what changed, branch and PR link, the real output of `pnpm check`, deviations from the
card, and changes you need from other owners. Never report as verified something you did not run.
