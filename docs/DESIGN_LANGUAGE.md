# Nebula Design Language

> Canonical visual authority. Anyone — human or agent — creating, changing or
> reviewing UI with `nebula-ds-react-library` reads this first. When a rule
> lives here, it is not decided again in application code.

## Identity

Nebula is a **clean-room sci-fi / NASA-punk minimalist** design system: modular
aerospace hardware utility, diffuse high-key matte ceramic surfaces, tactile
mechanical detents, single-point safety-orange contrast, and monospace
flight-deck telemetry. Primary visual references include *Oblivion* (2013),
*Moon* (2009), and clean-room aerospace interiors (see
[`docs/assets/nasapunk-mood-board.jpg`](assets/nasapunk-mood-board.jpg)).

- **Typography**: In the default **Apollo Ceramic** preset, three deliberate
  voices separate sci-fi presence from reading clarity: `Michroma` carries big
  display & section headlines (`display1`–`header3`), `Instrument Sans` carries
  `header4`–`header6`, `body1`–`body5`, and `button` labels for effortless
  scanning, and `Fragment Mono` carries telemetry `caption`s, badges, and
  instrument readouts. Optional presets (`bauhaus-74`, `gemini-orbital`,
  `classic`) supply their own pairings (`Classic` preserves `Orbitron` +
  `Roboto Mono`).
- **Style presets**: Apollo Ceramic ships as the 2.0 default, alongside
  built-in `bauhaus-74`, `gemini-orbital`, and `classic` presets selectable on
  `<ThemeProvider stylePreset={...}>`.
- **Structure over decoration**: pages and action-docked surfaces are unified
  sculpted SVG hulls (`Panel` with bays) and flat nested `Panel` hierarchy cards, and
  `Horizon` provides orbital, solar, telemetry, or classic decorative bands.
- **One heavy corner per element**: a single fully-rounded corner is the
  signature LCARS gesture (see Corners).

## Hard rules for application code

These are the rules that keep a consumer app *on-system*. Breaking any of
them is a review failure, not a style preference.

1. **No literal colors.** Never write a hex, `rgb()` or named color in app
   code. Use the semantic CSS variable (`var(--nb-background-primary)`, …) or,
   if you must read a value in JS, the token objects
   (`import { lightJsTokens, darkJsTokens } from 'nebula-ds-tokens'`).
   Semantic tokens first; raw primitives (`--nb-orange-500`, `--nb-gray-700`)
   only when no semantic role fits.
2. **No literal typography.** Never set font-family/size/weight by hand.
   Render text with the `Text` component and its `variant`
   (`display1…caption`, `header1-6`, `body1-5`, `button`). Only app-scale
   content that has no variant (rare) may use `--nb-font-size-*` tokens.
3. **Spacing comes from the scale.** `--nb-0…--nb-10` = 0, 4, 6, 8, 12, 16,
   24, 32, 40, 48, 64 px. No other values.
4. **Radii come from the scale.** `--nb-border-radius-10…500`
   (3…100 px). No other values.
5. **Borders/rings come from the scale.** `--nb-border-0…5` (0…8 px). Nebula
   draws outlines as `box-shadow` rings that grow on hover (2 px → 3 px) —
   reproduce that with the tokens, never with ad-hoc shadows.
6. **One `filled` button per view or panel — primary color is action-only.**
   The primary safety-orange accent (`--nb-primary-*`, `filled`, `accentBorder`)
   is reserved strictly for drawing attention to important interactions and
   primary actions. **Never** use primary color as a decorative or side visual
   element (flank icon buttons, ambient borders, or passive highlights).
   Everything else is `standard` (default for groups), `outlined` (tertiary
   emphasis), or `text` (inline/quiet). See Button roles below.
7. **Sparse flank actions.** `leftSideActions` and `rightSideActions` on
   `Panel` are only for views that genuinely need persistent side-rail tools.
   Do not populate flanks by default on every panel.
8. **Prefer sculpted hulls for titled or action-bearing panels.** Use
   `scooped={true}` (the default) whenever a `Panel` has a `title`,
   `headerActions`, or `footerActions`. Reserve flat panels
   (`scooped={false}` / `flat`) for passive, content-only nested cards and
   wells.
9. **Tooltips & hardware audio.** Provide concise tooltips on icon-only controls
   (`IconButton` accepts `tooltip` and auto-falls back to `aria-label`;
   `Button` accepts optional `tooltip`). Sci-fi hardware sound effects are
   enabled by default with the `'orbital'` theme (`soundThemes`: `orbital`,
   `nasapunk`, `lcars`, `terminal`) and can be muted via `<ThemeProvider sound={false} />`
   or toggled at runtime with `useSound()`.
10. **Never style `nb-*` classes from app CSS.** Components are customized
    through their props (`size`, `variant`, `rounded`, `outline`, `className`).
    `className` may add layout (flex, grid, margin) but must not override
    component internals.
11. **Don't hand-roll sculpted hull shapes.** A page shell or action-docked
    container is a sculpted `Panel`, a nested passive card is a flat `Panel`, a
    decorative band is `Horizon`. Compose them; never draw the geometry yourself.
12. **Icons** come from `@heroicons/react` (peer dependency) and are passed
    through `leftIcon` / `rightIcon` (Button), `icon` (IconButton/Menu items)
    or the `Icon` sizing wrapper. 16 px inside menus and selects, the
    component's own size elsewhere.
13. **Feedback uses both channels**: `flash('error'|'success')` for the
    whole-UI blink **and** `toast.error/success({...})` for the message, on
    any submit that can fail or succeed.

## Component roles

### Button — `variant` semantics (names are fixed)

| Variant | Look | Use for | Rule |
| --- | --- | --- | --- |
| `filled` | Orange background, near-black text | The single primary action | **One per view/panel** |
| `standard` | Transparent, quiet gray ring | Secondary actions, toolbars, most of a group | Default for groups |
| `outlined` | Transparent, orange ring | Tertiary emphasis, standalone openers | When the action deserves notice but isn't primary |
| `text` | No ring | Inline/quiet actions, nav | Never adjacent to a `filled` sibling |

Sizes `S` / `M` (default) / `L`. `type="button"` by default — pass
`type="submit"` inside forms. For links, wrap a button in `<a>` or style an
anchor as text; there is no `href` prop.

`IconButton` takes the same `variant`/`size`/`rounded` vocabulary and a
required `icon`.

### Corners — `rounded` vocabulary

Nebula 2.0 streamlines corners to three horizontal stacking primitives:

```
Default   ┌────┐      all four corners small (uniform baseline radius)
          └────┘

R         ┌────╮      right side fully rounded (caps right end of a stack)
          └────╯

L         ╭────┐      left side fully rounded (caps left end of a stack)
          ╰────┘
```

Read `R`/`L` as "the heavy side". Legacy single-corner variants
(`RTop`, `RBottom`, `LTop`, `LBottom`) were removed in 2.0.

**Pairing rule**: the heavy side points away from the structure the button
sits against. A button in a panel's footer row uses `rounded="R"` so the row
reads as one continuous LCARS bar.

**Horizontal button stacking (pill or half-pill)**: adjacent buttons in a
horizontal row must form either a **full pill** (`< - - - >`) or a
**half-pill** (`- - - >` / `< - - -`). Never point a heavy rounded cap inward
into an adjacent sibling button.

```
Full pill   < - - - >    rounded="L"  Default  Default  rounded="R"
Half-pill   - - - >      Default      Default  Default  rounded="R"
Mirrored    < - - -      rounded="L"  Default  Default  Default

Invalid     > - -        cap points inward into the next button
Invalid     - > -        cap breaks the middle of the stack
Invalid     > > >        repeated caps fight each other
```

- **Outer ends only**: inner buttons in a horizontal row always stay
  `rounded="Default"` (`-`). Only the outer free end(s) carry `L` / `R`.
- **Action rows & footers**: place secondary actions flat (`Default`) on the
  left and the primary `filled` action on the far right with `rounded="R"`
  (`- - >`), or cap both outer ends (`< - >`). In a left-aligned row, mirror
  the half-pill to `< - -`.
- **Responsive overflow (`⋯`)**: when a horizontal row collapses extra actions
  into an overflow menu trigger, keep the rounded cap on the outermost visible
  button — never leave a rounded cap pointing into the overflow trigger.

### Panels and hulls

- **Unified `Panel`** (replaces legacy `FramePanel`, `FrameConnector`, and separate
  hull wrappers):
  - **Sculpted SVG hull mode (default, `scooped={true}`)**: draws a continuous
    ResizeObserver-driven SVG hull with uniform compass corners
    (`--nb-scoop-base-r` / `cornerRadius`), outside title by default
    (`titlePlacement="outside" | "inside"`), `bayOutset` (`0` flush default),
    and independent left/right flanks.
    Pair with `PanelActionGroup` for automatic responsive three-dots overflow
    menus (including folding `leftSideActions` / `rightSideActions` into the
    header three-dots menu below `sm` / `768px` when `collapseSideActions` is
    `true`, the default) and compliant horizontal button stacking.
  - **Flat hierarchy mode (`scooped={false}` or `flat`, zero-overhead CSS)**:
    uniform-radius card with `surface` (`default | subtle | elevated`) and
    `outline` (`50 | 200 | 500 | 700`, default `'200'`) for passive nested
    background hierarchy inside sculpted consoles and pages.
  - **Outline & accent discipline**: prefer the default neutral hull (`outline="500"`
    on outer shells, `outline="200"` on inner panels). Reserve `accentBorder`
    (orange `--nb-primary-500` hull) sparingly for focused modal `Dialog`s or a
    single high-priority alert/hero panel — never on every panel.
  - **Title placement**: prefer `titlePlacement="outside"` (the default) so the
    title sits in its own carved cove vertically centered with `headerActions`.
    Use `'inside'` only when a compact card cannot afford the outside title step.
  - **Panel Hierarchy Ladder (`surface` drives the whole tier)**: `surface` is
    the single semantic hierarchy prop on `Panel`. Setting `surface` (or letting
    nested panels auto-step down `elevated → default → subtle`) automatically
    sets background, outline weight, concentric size (`dockGap`, scoop/corner
    radius, body padding), string title scale, and `PanelActionGroup` button
    size. `scooped` (`true` default vs `false` / `flat`) only controls hull
    geometry — it never alters surface, outline, size, or title scale.

    | Tier | Prop | Background token | Auto `outline` | Auto `size` | Auto title | Auto `PanelActionGroup` buttons |
    | --- | --- | --- | --- | --- | --- | --- |
    | **Outer shell** | `surface="elevated"` | `--nb-paper-background-primary` | `500` | `L` (`dockGap: 12`, `100%` radius, `24px` pad) | `header4` | `M` |
    | **Standard / inner module** | *(omit `surface`)* or `surface="default"` | `--nb-background-primary` | `200` | `M` (`dockGap: 8`, `72%` radius, `16px` pad) | `header5` | `S` (`--nb-2` gap) |
    | **Recessed well / callout** | `surface="subtle"` *(or auto inside `default`)* | `--nb-background-secondary-default` | `200` | `S` (`dockGap: 6`, `55%` radius, `14px` pad) | `header6` | `S` (`--nb-2` gap) |

    Any individual prop (`outline`, `size`, `dockGap`, `cornerRadius`, `flat`)
    still overrides its own dimension without breaking the rest of the tier.
  - **Form Panels (`as="form"` / `onSubmit`)**: whenever a `Panel` contains a
    form, pass `as="form"` and `onSubmit` directly on `<Panel>` and place the
    primary submit button in `footerActions` via `PanelActionGroup`
    (`type: 'submit'`, `variant: 'filled'`) — never render a floating submit
    button inside the form body or an `Input` `action` slot.
  - **Clickable / Selectable Cards (`interactive`)**: when a `Panel` acts as a
    selectable list item or clickable card, pass `interactive` and `onClick` on
    `<Panel>` so the entire card surface is clickable and keyboard-accessible
    (`role="button"`, `Enter`/`Space`) — never put a text `Button` inside a
    static panel as the only hit target.
  - **Single Overflow & Mobile Bottom Sheets**: always use `PanelActionGroup`
    for `headerActions` and `footerActions` (pass `overflowItems` for secondary
    actions that should always sit in `⋯`) — never hand-roll a standalone
    `<Menu iconOnly>` inside a bay, which causes duplicate `⋯` buttons when
    side actions fold on mobile. Keep `footerActions` at the default
    `compactMax={1}` so mobile (`xs`, `< 640px`) displays one primary action
    plus a `⋯` trigger that opens a bottom `Sheet`. **On mobile (`xs`/`sm`),
    action menus must always open as a bottom `Sheet`, never a floating
    dropdown `Menu`** (never pass `mode="menu"` for mobile UIs).
  - **Viewport App Shell + Background `Horizon`**: for full-page app shells,
    size the outer sculpted `Panel` to the viewport (`height: calc(100dvh - …)`)
    so `title`, `headerActions`, flank bays, and `footerActions` stay pinned
    while `.nb-panel__body` scrolls internally. Place
    `<Horizon mode="orbital" backdrop />` behind the shell — it handles fixed
    positioning, mid-screen height (`50dvh`), horizontal bleed on mobile and
    desktop, and progressive bottom-to-center line thickness automatically.
    Never hand-roll fixed positioning divs around `Horizon` or cram it inside
    a narrow card.
- **Tactile controls**: `Switch` (detent rocker), `SegmentedControl` (gliding
  rail), `Slider` (vernier fader with detent stops), and `Input` with optional
  LCARS stacked `action` end-cap.

### Layout — `Grid` & `GridItem`

Nebula ships a token-locked CSS Grid layout primitive (`Grid` + `GridItem`) so
page shells, consoles, card galleries, and form sections share one spatial
grammar instead of ad-hoc `display: grid` CSS.

- **Token-locked spacing rhythm**: `gap`, `rowGap`, `columnGap`, and `padding`
  accept only Nebula's spacing scale (`0`–`10` → `--nb-0`…`--nb-10`).

| Prop value | Token | Size | Typical use |
| --- | --- | --- | --- |
| `3` | `--nb-3` | `8px` | Tight switch/telemetry stacks |
| `4` | `--nb-4` | `12px` | Form field pairs, compact action bars |
| `5` *(default)* | `--nb-5` | `16px` | Standard panel & card grids |
| `6` | `--nb-6` | `24px` | Primary console modules inside an outer shell |
| `7`–`8` | `--nb-7`/`--nb-8` | `32px`/`40px` | Page-level section cadence |

- **Fluid intrinsic tracks (`auto-fit` / `auto-fill`)**: use
  `columns="auto-fit"` *(default)* when cards should stretch to fill the row,
  or `columns="auto-fill"` to preserve empty ghost slots. Minimum track widths
  come strictly from `--nb-10` (`64px`) multiples via `minColumn`:
  - `'S'` (`224px`, `3.5 × --nb-10`) — compact telemetry tiles, stat cards, segmented control pairs.
  - `'M'` (`320px`, `5 × --nb-10`, *default*) — standard nested `Panel`s and form cards.
  - `'L'` (`416px`, `6.5 × --nb-10`) — wide side-by-side console modules and comparison cards.
- **Container-aware breakpoints (`responsive="container"`, default)**:
  explicit and responsive column maps (`columns={{ base: 1, sm: 2, md: 4, lg: 12 }}`)
  and `GridItem` spans (`colSpan={{ base: 1, md: 8 }}` or `colSpan="full"`)
  evaluate against the grid's enclosing container width via CSS `@container`
  queries using Nebula's breakpoint scale (`base < 640px`, `sm ≥ 640px`,
  `md ≥ 768px`, `lg ≥ 1024px`, `xl ≥ 1280px` — matching `useBreakpoint` and
  `Panel`'s `768px` flank-collapse threshold). Because grids live inside
  `Panel`s, they collapse cleanly whenever the enclosing panel narrows, not
  only when the viewport shrinks. Opt into viewport `@media` queries with
  `responsive="viewport"` only when page-window breakpoints are explicitly
  required.
- **Asymmetric 12-column consoles & spans**: combine `columns={{ base: 1, md: 12 }}`
  with `GridItem` `colSpan` (`1`–`12` or `'full'` for `1 / -1`), `colStart`,
  and `rowSpan`. Always pair responsive `columns` with responsive `colSpan` so
  items collapse cleanly to 1 column on narrow containers.
- **Subgrid baseline alignment**: pass `rowSpan` + `subgrid="rows"` on
  `GridItem` (progressive `grid-template-rows: subgrid` with a same-cascade
  fallback) so sibling cards with uneven titles or descriptions align their
  headers, bodies, and footer actions across the row.
- **Adaptive full-height grids (`fullHeight`)**: pass `fullHeight` on `Grid`
  inside viewport-sized `Panel`s or fixed-height shells so the grid and its rows
  stretch to fill available vertical space (`align-content: stretch`,
  `min-block-size: 100%`, `flex: 1 0 auto`) while still allowing the parent to
  scroll cleanly whenever wrapped content exceeds that height.
- **Overflow & accessibility discipline**: `GridItem` enforces
  `min-inline-size: 0` so wide inputs and code blocks never blow out a track.
  Never reorder interactive items visually with `grid-auto-flow: dense` or CSS
  `order` — keep visual order aligned with DOM tab order.

### Typography — `Text` variants

Apollo Ceramic uses `Michroma` for `display1`–`header3`, `Instrument Sans` for
`header4`–`header6`, `body1`–`body5`, and `button`, and `Fragment Mono` for
`caption` and telemetry badges (`Classic` preserves `Orbitron` + `Roboto Mono`).
`component` picks the HTML tag (`h1…h6`, `p`, `span`, `label`) independently of
`variant`.

### Feedback

- **`Flash`** — `useFlash().flash('error' | 'success', {repeats, duration})`:
  blinks the entire UI (backgrounds, buttons, frames) twice by default.
  Requires `<FlashProvider>` around the app content.
- **`Toast`** — `useToast()` with `.create/.success/.error/.warning/.info/
  .loading({...})`, `action: {label, onClick}`, `closable`; `<ToastProvider>`
  (or a module-level `createToastStore()` + one `<Toaster store={…} />` for
  non-React callers). Renders as a **Minimal LCARS Elbow**: a constant-width
  `8px` concentric tone sweep framing a flat elevated ceramic card with an
  inline Nebula `Button` action and quiet dismiss trigger.
- Provider order: `ThemeProvider > FlashProvider > ToastProvider > content`.

### Theming

Two themes, light (default) and dark. `<ThemeProvider theme>` sets
`data-nb-theme` on a wrapper `<div>` — everything below switches, and nested
providers theme only their subtree. For whole-page apps use
`target="document"`: the attribute lands on `<html>`, so the page background
and portalled overlays (toasts, menus, dialogs) resolve the same theme
instead of staying light. Generated files
(`src/styles/tokens/primitives.css`, `src/styles/themes/*.css`) are the
runtime source of truth; regenerate with `pnpm generate-themes`, never
hand-edit them.

## Do / Don't

**Don't** — a form footer:

```tsx
// ❌ literal colors, ad-hoc spacing, two filled buttons, hand-rolled radius
<div style={{display: 'flex', gap: 10, marginTop: 20}}>
  <button style={{background: '#E6873E', color: '#111', borderRadius: 40}}>Save</button>
  <button style={{background: '#E6873E', color: '#111'}}>Delete</button>
</div>
```

**Do**:

```tsx
// ✅ tokens via variants, one primary, LCARS corner pairing
<div style={{display: 'flex', gap: 'var(--nb-4)', marginTop: 'var(--nb-5)'}}>
  <Button variant="standard" size="S" text="Delete" />
  <Button variant="filled" size="S" rounded="R" text="Save" />
</div>
```

**Don't** — drawing a sculpted hull by hand with divs and SVGs.
**Do** — `<Panel title="Ship status" headerActions={…} footerActions={…}>`.

**Don't** — `<h3 style={{fontFamily: 'Orbitron', fontSize: 30}}>` headings.
**Do** — `<Text component="h3" variant="header3">`.

**Don't** — ad-hoc CSS grids with drifting pixel thresholds:

```tsx
// ❌ arbitrary minmax px, un-tokenized gap, viewport-only layout
<div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20}}>
  <Panel surface="default" outline="200">…</Panel>
  <Panel surface="default" outline="200">…</Panel>
</div>
```

**Do**:

```tsx
// ✅ token-locked Nebula Grid with fluid tracks or container-responsive spans
<Grid columns="auto-fit" minColumn="M" gap={6} align="start">
  <Panel surface="default" outline="200">…</Panel>
  <Panel surface="default" outline="200">…</Panel>
</Grid>
```
