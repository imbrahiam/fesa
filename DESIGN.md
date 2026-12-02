# FESA design system

One system for the web panel, the public site and the Expo app. The tokens live in
`src/styles/app.css` (web, OKLCH) and `mobile/src/core/theme.ts` (app, hex). The two files hold
the same values. Change a colour in both or in neither.

**Feeling:** calm, warm, trustworthy. Quiet surfaces, one soft brand colour, nothing shouting.

## 1. Colour

### Brand: soft crimson, only for the primary

The logo red (`#E33022`) softened: same family, less chroma, so it never glares. Hue 27 in OKLCH.

| Step | Hex       | OKLCH          | Role                                                   |
| ---- | --------- | -------------- | ------------------------------------------------------ |
| 50   | `#FFF4F2` | 0.975 0.012 27 | Icon tile behind a crimson glyph (light)               |
| 100  | `#FFE7E4` | 0.948 0.025 27 |                                                        |
| 200  | `#FED1CB` | 0.898 0.052 27 | Coloured outline, when one is ever needed (light)      |
| 300  | `#FAB1A8` | 0.826 0.087 27 | Crimson glyph on its dark tile                         |
| 400  | `#EC8B81` | 0.738 0.12 27  | Focus ring (light)                                     |
| 500  | `#D9695F` | 0.652 0.142 27 | Focus ring and pressed primary (dark)                  |
| 600  | `#BE4B43` | 0.565 0.15 27  | **Primary**: filled button, link, glyph on its 50 tile |
| 700  | `#9A3932` | 0.48 0.132 27  | Pressed or hovered primary (light)                     |
| 800  | `#752B26` | 0.395 0.105 27 |                                                        |
| 900  | `#511E1A` | 0.31 0.078 27  |                                                        |
| 950  | `#34120F` | 0.235 0.055 27 |                                                        |

Crimson is spent on exactly these: the one primary action of a screen, focus rings, links, and an
icon that sits on its own crimson tile. Everything else is neutral. That includes selected chips,
tabs, nav rows, steppers, progress, hover, the tab bar, the back button and decorative blocks.
When everything is red, nothing is.

Text on the primary is the soft white `#FFFBFA` (4.8:1). The primary keeps the 600 step in dark
mode too, because it still stands 3.8:1 from the page.

### Neutrals: warm, never pure

| Role                    | Light                | Dark                  | Token (web / app)                      |
| ----------------------- | -------------------- | --------------------- | -------------------------------------- |
| Page                    | `#FEFEFC`            | `#131211`             | `background`                           |
| Chrome (sidebar)        | `#F9F8F7`            | `#1E1D1D`             | `sidebar` / `surface`                  |
| Card                    | `#FEFEFC` + hairline | `#1B1A19` + hairline  | `card`                                 |
| Sunken (fields, wells)  | `#F4F3F1`            | `#1E1D1C`             | `muted`                                |
| Text                    | `#2C2C2B`            | `#E6E5E3`             | `foreground`                           |
| Secondary text          | `#6F6F6D` (5.0:1)    | `#9F9E9D` (6.5:1)     | `muted-foreground` / `mutedForeground` |
| Hairline                | ink at 9%            | white at 8%           | `border`                               |
| Field border            | ink at 13%           | white at 14%          | `input`                                |
| Selected (chip, filter) | ink fill, page text  | soft white, page text | `foreground` / `selected`              |

No `#FFFFFF` surfaces and no `#000000` text. The pure white `logo-plate` exists only behind product
photos and brand logos, which are drawn for white.

### Status

Status colours are tuned to the same softness. Each has a strong colour for text and icons, and a soft
wash for its background. Status is always said in words too; colour only reinforces it.

| Meaning | Light text / wash     | Dark text / wash      |
| ------- | --------------------- | --------------------- |
| Success | `#2B7440` / `#EAF8EC` | `#95CEA0` / `#132416` |
| Warning | `#8D5E00` / `#FCF2E4` | `#DFB67D` / `#291D0B` |
| Info    | `#1F689D` / `#E8F5FF` | `#8DC4F3` / `#10212F` |
| Danger  | `#AC3037` / `#FFEEED` | `#D15B5C` / `#2E1818` |

The danger red belongs to the same family as the brand red, so danger is never a filled button
beside the primary. A destructive action is a quiet button with danger text that asks for
confirmation. An error is danger text with an icon and a sentence.

## 2. Icons and outlines

- **Neutral by default.** An icon takes the colour of the text beside it (`foreground` or
  `muted-foreground`).
- **Colour only on its own tile.** A coloured icon sits on a tile of its own hue: crimson 600 on
  crimson 50 in light mode, crimson 300 on `#3B1C19` in dark mode. The status colours work the same
  way: the strong colour on its soft wash.
- **Without a tile, stay soft and thin.** An icon without a tile never takes the strong colour. If it
  needs colour at all, use a light step (crimson 400, or the status colour at the same lightness),
  never a heavy one.
- **Fine strokes.** Line icons use a 1.5 stroke. On the web, `svg.lucide` is set to 1.5 globally. In
  the app, use SF Symbols at regular weight and Material Symbols at weight 300. Never bold.
- **Outlines are hairlines.** Borders are 1 px at the `border` or `input` alpha. A coloured outline,
  if ever needed, uses the 200 step in light mode and the 800 step in dark mode. Never the 600, never
  2 px. The keyboard focus ring on buttons and links is the only exception: 2–3 px in crimson 400
  or 500, offset from the control. **Text fields focus in neutral** (`focus`, a mid grey), never
  crimson: a red-ish outline on a field reads as an error.

## 3. Shape, type and space

- **One shape per kind of control.** Buttons, chips and tabs are pills on the web; in the app,
  buttons and fields are 12 pt rounded rectangles. Inputs and rows are rounded rectangles.
  Avatars and icon buttons are circles.
- **Corners grow with the container:** control < row < card < sheet. Nested corners are concentric.
  The web base radius is `0.625rem`; the app uses `radius` in `theme.ts`.
- **Type:** Geist on the web, the system font in the app. Compact product scale: body 15–16, controls
  14 medium. Titles use medium or semibold weight, never display sizes inside the panel or the app.
  Numbers use tabular figures.
- **Space** comes from the `spacing` scale (4, 8, 12, 16, 24, 32). Density comes from grouping, not
  from extra padding.
- **Touch:** 48 minimum target in the app (`touchTarget`), even when the control looks smaller.

## 4. Behaviour

- **Every screen works in light and dark from the same tokens,** with no per-scheme branches in
  screens.
- **Pressed and hover** states change the fill (primary to 700, neutral to the next ink step). They
  do not fade the whole control.
- **Disabled** is 50% opacity. **Busy** keeps the label and shows a spinner in place.
- **Feedback appears where the action happened,** and every state is designed: empty, loading,
  error, success.
- **Contrast:** AA everywhere (4.5:1 for text, 3:1 for icons and outlines that carry meaning).
  Every pair in this file was checked.

## 5. Components per platform

- **Web:** shadcn/ui only, themed by these tokens. Missing pieces are added from shadcn, not
  hand-written.
- **App:** no shadcn. A native component comes first (tabs, headers, sheets, pickers, switches,
  menus, system symbols), since it brings the platform's behaviour and accessibility. Where no native
  component exists, a custom one is built. It can be fully custom, but it is still a reusable
  component in `mobile/src/components/ui` or in its feature, and it takes every value from
  `theme.ts`. Native or custom, everything shares this one system: the same colours, shapes, icon
  rules and states.

## 6. Layout in the app

- **Nothing is public.** Without a session the only screen is sign in, with the app icon, and no tab
  bar. The tabs appear once the person is signed in.
- **Titles are quiet.** The tab bar already says where you are, so a tab's title is small and
  centred under the camera (`ScreenTitle`); pushed screens use the same centred native header.
- **Space separates, lines don't.** No divider between list rows, no rule above the bottom action,
  no outline on photos. Groups of facts sit on one soft surface (`InfoList`) as label and value.
  Idle fields are a fill only; the outline appears for focus or error.
- **Words over marks.** No middle dots or status dots between facts. Each fact has its label, or
  sits in its own column (name and code left, price and availability right).
- **Filters are menus.** A filter is one icon beside the search field that opens the platform's
  own dropdown (`FilterMenu`); while a filter is on, the button fills with ink. The menu itself
  takes the system's colours (on Android, the wallpaper palette).
- **Photos sit on their own ground.** Product photos are shot on white. They are multiplied onto a
  plate (white in light mode, a soft warm grey in dark mode), so no white box ever shows and dark
  products keep their contrast. Tapping the photo on a product opens it full screen on that same
  ground, with pinch and double-tap zoom.
- **One rhythm.** 16 pt screen margins, 8 pt between a label and its control, 24 pt between groups,
  and 8 pt of vertical padding inside list rows.

## 7. Changing the system

Only the lead changes tokens. Add a colour only when it has a named job that no existing role
covers. Update this file, `app.css` and `theme.ts` together, and check the contrast of every new
pair.
