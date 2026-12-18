# Review instructions

Failure in this repo means a user reaches data or actions their role doesn't allow (a customer
seeing another customer's requests, a sales user acting as admin), or private server code reaching
the browser. That's always Important.

- A claim about behavior needs a file and a line as evidence.
- Every server function that reads or writes private data must use `authenticated` or
  `withRole(...)` and `context.user`; a page guard alone is not protection.
- If a bug is part of a pattern, say so, so every case gets fixed.
- When the schema changes, check that the migration was generated, not hand-edited.
- Skip lockfiles, generated code (`src/paraglide`, `src/routeTree.gen.ts`), and anything CI already
  checks (Biome, types, ownership).
- Style and naming are a Nit. Report five of those at most.
