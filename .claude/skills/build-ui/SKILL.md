---

name: build-ui
description: Build or change any screen or component. Use for new pages, forms, tables, empty and loading states, dark mode, responsive layout, copy, and any review of how the interface looks or feels.
---

# Build UI

## Materials

- **Components: shadcn/ui only.** Check `src/components/ui` first; add a missing one with
  `pnpm dlx shadcn@latest add <name>` (the shadcn MCP in `.mcp.json` lists them). Never hand-write
  what shadcn ships, never add another component library, never edit files in `src/components/ui`
  to restyle one screen: compose and pass `className`.
- **Colour: theme tokens only, as `DESIGN.md` says.** Warm neutrals everywhere; the soft crimson
  (`bg-primary`, `text-primary`, `bg-primary-soft`) only for the one primary action, focus, links
  and an icon on its own tile. Selected chips, tabs, steppers and big blocks use `bg-foreground
  text-background` or the neutral fills. Status uses `text-success` on `bg-success-soft` (also
  `warning`, `info`, `destructive`). No hex, no `bg-gray-500`, no new accent colour. If it works in
  light it must work in dark with no `dark:` override, because the token changes, not the class.
- **Text: Spanish, in `messages/es.json`**, read as `m.some_key()`. Keys are English snake_case,
  prefixed by feature. Formal address (usted). Numbers, money and dates through `src/lib/format.ts`.
- **Icons:** `lucide-react`, only where they carry meaning, at the global 1.5 stroke. Neutral by
  default; a coloured icon sits on a tile of its own hue, otherwise it stays soft (see `DESIGN.md`).

## Layout rules of this product

- The site header scrolls away with the page. Never `sticky` or `fixed`.
- On the landing page, header plus hero fill exactly the first screen (`min-h-svh`).
- `html` owns the canvas colour and `body` stays transparent; `CanvasTone` gives overscroll the
  footer's colour near the end. Do not set a background on `body` and do not use
  `overscroll-behavior`.
- Design for a phone first. Nothing scrolls sideways at 360 px.

## Every screen answers four states

Loading (a `Skeleton` in the shape of the content), empty (an `Empty` that says what to do next),
error (what happened and a way to retry), and full. A screen with only the full state is unfinished.

## Every action answers the user

- A pressed control reacts at once (shadcn does this; do not remove it).
- While a request is pending the control is disabled and says so.
- The result shows **where the user acted**: the row changes, the badge updates. A toast alone is
  the minimum, not the goal.
- A state is always said in words; colour only reinforces it.
- Forms: a visible label per field, the error next to the field, the typed values kept on failure.

## Finish

Working is the starting point. Before you call a screen done, look at it and ask what would make it
feel made by hand:

- Spacing follows one rhythm; edges align; one clear thing to do first on the screen.
- Fewer words. If a line needs explaining, rewrite it.
- Numbers use `tabular-nums`; headings use `text-balance`.
- Motion only where it explains a change, short, and off under `motion-reduce`.
- Keyboard: every control reachable, focus visible, `Esc` closes what opened.
- Checked in light and dark, at phone and desktop width, with real and with long content.

Attach light and dark screenshots to the PR.
