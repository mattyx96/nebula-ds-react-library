# Nebula Design Language

> Canonical visual authority. Anyone — human or agent — creating, changing or
> reviewing UI with `nebula-ds-react-library` reads this first. When a rule
> lives here, it is not decided again in application code.

## Identity

Nebula is a retro-futuristic system: 1970s space-age optimism, Bauhaus geometry,
and the structural language of Star Trek's LCARS interface.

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
6. **One `filled` button per view or panel.** Everything else is `standard`
   (default for groups), `outlined` (tertiary emphasis) or `text`
   (inline/quiet). See Button roles below.
7. **Never style `nb-*` classes from app CSS.** Components are customized
   through their props (`size`, `variant`, `rounded`, `outline`, `className`).
   `className` may add layout (flex, grid, margin) but must not override
   component internals.
8. **Don't hand-roll LCARS shapes.** A page shell or action-docked container
   is a sculpted `Panel`, a nested card is a flat `Panel`, a decorative band is
   `Horizon`. Compose them; never draw the geometry yourself.
9. **Icons** come from `@heroicons/react` (peer dependency) and are passed
   through `leftIcon` / `rightIcon` (Button), `icon` (IconButton/Menu items)
   or the `Icon` sizing wrapper. 16 px inside menus and selects, the
   component's own size elsewhere.
10. **Feedback uses both channels**: `flash('error'|'success')` for the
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
  - **Flat hierarchy mode (default, zero-overhead CSS)**: uniform-radius card
    with `surface` (`default | subtle | elevated`) and `outline`
    (`50 | 200 | 500 | 700`, default `'200'`) for clear nested background
    hierarchy inside sculpted consoles and pages.
  - **Sculpted SVG hull mode (auto-engaged)**: activates automatically when any
    carved bay or hull prop is passed (`headerActions`, `leftSideActions`,
    `rightSideActions`, `footerActions`, `titlePlacement`, `accentBorder`,
    `cornerRadius`, `bayOutset`) or `scooped`. Draws a continuous
    ResizeObserver-driven SVG hull with uniform compass corners
    (`--nb-scoop-base-r` / `cornerRadius`), outside title by default
    (`titlePlacement="outside" | "inside"`), `bayOutset` (`0` flush default),
    and independent left/right flanks.
    Pair with `PanelActionGroup` for automatic responsive three-dots overflow
    menus (including folding `leftSideActions` / `rightSideActions` into the
    header three-dots menu below `sm` / `768px` when `collapseSideActions` is
    `true`, the default) and compliant horizontal button stacking.
  - **Outline & accent discipline**: prefer the default neutral hull (`outline="500"`
    on outer shells, `outline="200"` on inner panels). Reserve `accentBorder`
    (orange `--nb-primary-500` hull) sparingly for focused modal `Dialog`s or a
    single high-priority alert/hero panel — never on every panel.
  - **Title placement**: prefer `titlePlacement="outside"` (the default) so the
    title sits in its own carved cove vertically centered with `headerActions`.
    Use `'inside'` only when a compact card cannot afford the outside title step.
  - **Nesting rule**: inside an outer sculpted page shell, use sculpted inner
    `Panel`s (`scooped` or with `headerActions`/`footerActions`, `surface="default"`,
    calmer `outline="200"`) for distinct titled/actioned modules so they carry
    Nebula's tactile bumps too. Keep `Panel` flat (`surface="default"`,
    `outline="200"`, no bays) only for passive field groups or simple readouts.
  - **Viewport App Shell + Background `Horizon`**: for full-page app shells,
    size the outer sculpted `Panel` to the viewport (`height: calc(100dvh - …)`)
    so `title`, `headerActions`, flank bays, and `footerActions` stay pinned
    while `.nb-panel__body` scrolls internally. Place `<Horizon mode="orbital"
    aria-hidden="true" />` full-viewport-width (`position: fixed; inset-inline: 0;
    bottom: 0; z-index: 0; pointer-events: none;`) behind the shell — never
    crammed inside a narrow card.
- **Tactile controls**: `Switch` (detent rocker), `SegmentedControl` (gliding
  rail), `Slider` (vernier fader with detent stops), and `Input` with optional
  LCARS stacked `action` end-cap.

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
