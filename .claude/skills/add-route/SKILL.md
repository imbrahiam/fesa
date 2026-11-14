---

name: add-route
description: Add or change a page, a route, or any place where the UI reads or writes server data. Use for new screens, search and filter state, loaders, queries, mutations and navigation.
---

# Add a route

The reference is the catalogue: `src/routes/_site/catalog.tsx` and `src/features/catalog/`. Copy its
shape; do not invent a second one.

## Where things go

| File                                            | Holds                                                      | Owner    |
| ----------------------------------------------- | ---------------------------------------------------------- | -------- |
| `src/features/<feature>/<feature>.schema.ts`    | Zod schemas and the types derived from them                | backend  |
| `src/features/<feature>/<feature>.functions.ts` | Server functions: validate, then call `src/server`         | backend  |
| `src/features/<feature>/<feature>.queries.ts`   | Query keys and `queryOptions`                              | frontend |
| `src/features/<feature>/components/`            | Components of that feature                                 | frontend |
| `src/routes/...`                                | The route: search validation, loader, head, page component | frontend |

Route files and paths are English (`/requests/new`, never `/solicitudes`). Run `pnpm dev` while you
work: it regenerates `src/routeTree.gen.ts`, which you never edit.

## Reading data

1. **The URL is the state** for anything a user could share or reload into: search text, filters,
   page, sort, selected tab. Declare it with `validateSearch: <zod schema>`. Give each field
   `.optional().catch(undefined)` so a hand-typed URL degrades instead of crashing.
2. `loaderDeps: ({ search }) => search`, then
   `loader: ({ context, deps }) => context.queryClient.ensureQueryData(xQueryOptions(deps))`.
3. The component reads the same entry with `useSuspenseQuery(xQueryOptions(search))`. Data is never
   `undefined` there; do not write loading branches inside the page.
4. Change the state with `<Link search={(previous) => ({ ...previous, page: 2 })}>` or `navigate`.
   Reset `page` when a filter changes.

What this buys, so do not undo it: real data in the server-rendered HTML, preload on hover (the
router default is `intent`), the previous screen kept until the next is ready, one cache entry
shared by loader and component.

Never fetch in `useEffect`, never call `fetch` on your own endpoint, never copy server data into
`useState`.

## Writing data

`useMutation` calling a server function. On success, invalidate by key
(`queryClient.invalidateQueries({ queryKey: xKeys.all })`). Show the result where the user acted;
disable the control while pending; on error keep what the user typed.

## Every route has

- `head` with a Spanish title from messages.
- A `pendingComponent` shaped like the final layout (shadcn `Skeleton`) when the loader can be slow.
- An empty state (shadcn `Empty`) that says what to do next.
- Errors and 404s fall to the router defaults in `src/components/route-states.tsx`. A page of the
  public site renders its own header, so it sets `errorComponent: SitePageError`. Do not set
  `notFoundComponent` on a page without child routes: it would swallow unknown addresses below it
  and show the page instead of the 404. A record that does not exist is `throw notFound()` in the
  loader, never an empty page.
- Guarded pages check the session in `beforeLoad` of their layout route and `throw redirect(...)`.
  A check inside a component is not a guard.

## A module of the panel

Everything under `/dashboard` already has a session (`context.user`), the sidebar and the
breadcrumbs. A module is one entry in `src/features/dashboard/navigation.ts` (path, roles, label,
icon) plus its route file in `src/routes/dashboard/`, which keeps these three lines:

```ts
beforeLoad: ({ context }) => requireModule('requests', context.user),
staticData: { crumb: modules.requests.label },
pendingComponent: ModuleSkeleton,
```

To build a module, replace `<ModulePlaceholder />` in its route with the real screen. A nested page
(`dashboard/requests.$requestId.tsx`) adds its own `staticData.crumb` to extend the trail. Settings
open as a dialog over any page with `?settings=profile|appearance|security`.

## Before you finish

Type errors in `Link to`, `search` or `params` are real bugs: fix the route, never cast. Reload the
page with filters set, go back and forward, and open it with JavaScript still loading (the
server-rendered HTML must already show the data).
