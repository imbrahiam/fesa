---

name: ship-change
description: Start and finish a task the house way - confirm the assignment, branch, commit, verify, open the pull request and report. Use at the start of any task and before saying it is done.
---

# Ship a change

## Before the first edit

1. `git config --get fesa.member` tells you whose clone this is. Missing: run
   `pnpm bootstrap <member>` after asking the person who they are.
2. Find the task in `docs/tareas.md` under that member. Not there, or under someone else: stop and
   say so.
3. `git switch main && git pull`, then `git switch -c <member>/<type>/<slug>`.
4. Read the skill for the kind of work (see `AGENTS.md`, "Skills").

## While working

- Stay inside the member's paths. A change you need elsewhere is a note for its owner, not an edit.
- Commit as you go: one purpose per commit, `type(scope): subject`, each one passing `pnpm check`.
- The hooks check ownership, branch name, lint and commit message. A hook that stops you is telling
  you something; fix the cause. Never `--no-verify`.

## Before the pull request

1. `pnpm check` and `pnpm build` pass. Keep the real output.
2. You used the change in `pnpm dev`: the main path, an invalid input, an empty result.
3. Read your own diff top to bottom (`git diff main...`). Remove leftovers: debug output, unused
   code, unrelated formatting.
4. `git push -u origin HEAD`, then `gh pr create --base main` with the template filled in Spanish
   and the board issue closed (`Closes #<number>`).

## Report (Spanish)

- Qué cambió, en una o dos frases.
- Rama y enlace del PR.
- Salida real de `pnpm check`.
- Desviaciones respecto a la tarjeta, y por qué.
- Cambios que necesitas de otros responsables, con archivo y descripción exacta.

Say plainly what you did not verify. The lead reviews and merges; you do not merge.
