---

name: build-mobile-screen
description: Build or change anything in the Expo app under mobile/ - a screen, a route, a component, a form, reading or writing API data, navigation, dark mode or accessibility. Use for any task whose files are in mobile/.
---

# Build a mobile screen

The app is Expo SDK 58 + Expo Router + TanStack Query, organised as Clean Architecture per feature.
Read `README.md` ("Aplicación móvil") once, then follow this.

## 1. Use current Expo documentation, never memory

Expo changes every SDK. Before writing code that touches an Expo, Expo Router or React Native API:

1. Check the `expo` version in `mobile/package.json` (today 58).
2. Read the versioned page: `https://docs.expo.dev/versions/v58.0.0/` and, for routing,
   `https://docs.expo.dev/router/introduction/`. The index with corrections to common mistakes is
   `https://docs.expo.dev/llms.txt`.
3. Or ask Context7 (`.mcp.json`) for `/expo/expo` with version `58`.
4. Add a library only with `pnpm -F @fesa/mobile exec expo install <package>`, then pin the exact
   version it chose. Prefer a library Expo Go already includes; anything else needs a development
   build and the lead's approval.

## 2. Where code goes

```
mobile/src/
  app/                       Routes only. A file is a screen; it validates params and renders a
                             screen from features/. No logic, no fetching here.
  features/<feature>/
    domain/                  Types and rules. Pure TypeScript: no React, no fetch. Tested.
    data/                    <feature>.api.ts (HTTP via core/http) and <feature>.queries.ts.
    presentation/            Screens and components of the feature.
  components/ui/             Shared components: Text, Button, IconButton, TextField, SearchField,
                             FilterMenu (native dropdown), SegmentedControl, InfoList, Icon,
                             IconTile, ScreenTitle, BottomBar, StateView. Use these first.
  core/                      config (API URL), http, auth-client, query-client, theme.
```

Dependencies point inwards: presentation → data → domain. Domain imports nothing from the others.

## 3. Contracts are shared with the server

- Request and response shapes live in the web project's `src/features/<feature>/<feature>.schema.ts`
  (owned by Enderson) and are imported as `@contracts/<feature>/<feature>.schema`. Never redefine a
  shape the server already defines; ask its owner to add it.
- Those schema files may import only `zod`, so they run on the phone too.
- Every response is parsed with its schema in `core/http` (`apiGet`, `apiPost`). The session cookie
  is attached there; never call `fetch` from a screen.

## 4. Reading and writing data

- Reads: `queryOptions` / `infiniteQueryOptions` in `data/<feature>.queries.ts`, keys start with the
  feature name, used with `useQuery`. No `useEffect` fetching, no server data in `useState`.
- Writes: `useMutation`. On success, invalidate the feature's keys so every screen updates.
- Who the user is comes from `useSessionUser()` (Better Auth). Never send a user id or role in a
  request body; the server reads the session.
- Private screens go inside `Stack.Protected` in `app/_layout.tsx`. The API still checks the role:
  the guard is for navigation, the server is the protection.

## 5. The screen itself

- **Components: native first, then our own.** shadcn is for the web only. Use the native component
  when one exists (NativeTabs, Stack headers, form sheets, the platform picker, `Switch`, context
  menus, `expo-symbols`), checked in the current Expo docs. When none exists, build it as a custom
  component: shared ones in `components/ui`, feature-only ones in the feature's `presentation/`.
  Any custom component may be as bespoke as the design needs, but it takes every colour, radius,
  space and state from `core/theme` and `DESIGN.md`, so the app reads as one system. A screen never
  styles a one-off control inline; it composes components.

- **Text:** Spanish, in `messages/es.json` (same file as the web), read as `m.key()`. Prefix new
  keys with `mobile_` unless the web already has the exact text. Formal address (usted).
- **Colour and spacing:** only `useTheme()` colours and `spacing` / `radius` from `core/theme`. No
  hex values in a screen. Light and dark come from the same tokens. Follow `DESIGN.md`: `primary`
  only for the primary action, focus and links; selection uses `selected`; a coloured icon sits on
  its own soft tile (`primarySoft`, `successSoft`...); icons are SF Symbols regular / Material
  weight 300, never bold.
- **Every screen answers four states:** loading, empty (says what to do next), error (what happened
  and Reintentar) and full. Use `StateView`.
- **Anatomy:** a title that says where you are; the content immediately; one primary action within
  thumb reach. Tabs are places, never actions. Hierarchy pushes; a self-contained task (a new
  request) is a modal.
- **Lists:** rows at least 48 high; name leads, the number people compare (price) sits top-right with
  `tabular-nums`; supporting facts small below. Only what needs attention gets colour.
- **Forms:** one column, visible label per field, the right keyboard (`email-address`, `number-pad`)
  and autofill type, validation on submit with the error under the field in words that say how to
  fix it, the typed values kept on failure, the button shows progress and blocks double taps.
  Validate with the shared Zod schema through a pure function in `domain/` with tests.
- **Touch and access:** targets at least 48, `accessibilityRole` and labels on every control, text
  scales with the system font size, state said in words and not only colour, works with TalkBack
  and VoiceOver.
- **Feel:** a press reacts at once; results show where the user acted; no blocking alerts for
  reversible things.
- `Link asChild` breaks a child whose `style` is a function (`Pressable`, `Button`); navigate with
  `router.push` in `onPress` instead.

## 6. Check before the pull request

1. `pnpm check` from the repository root (lint, both type checks, all tests).
2. Run it: `pnpm db:up`, `pnpm dev --host` (root) and `pnpm -F @fesa/mobile start`; open it in
   Expo Go on your phone (same Wi-Fi) or an emulator. Walk the main path, an invalid input, an empty
   result, signed out and signed in, light and dark.
3. Attach light and dark screenshots to the PR. Then follow `ship-change`.
