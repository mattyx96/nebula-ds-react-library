# Frame & layout

> **2.0 note**: `FramePanel` and `FrameConnector` were removed in Nebula 2.0
> and replaced by the unified **`Panel`** + **`PanelActionGroup`**. `Panel`'s
> oversized bottom-left `round="lg" | "xs"` prop was also removed in favour of
> uniform corners and explicit `surface` hierarchy.

## Panel + PanelActionGroup (3-tier hierarchy ladder + sculpted/flat geometry)

`surface` is the single hierarchy prop on `Panel` — background, `outline`,
concentric `size` (`dockGap`, scoop/corner radius, body padding), string title
scale, and `PanelActionGroup` button size all follow automatically. Nesting
steps down automatically (`elevated → default → subtle`) when a child `Panel`
omits `surface`. Geometry (`scooped={true}` default vs `flat` / `scooped={false}`)
is completely decoupled from surface hierarchy.

| Tier | Usage | Background | Auto `outline` | Auto `size` | Auto title | Auto actions |
| --- | --- | --- | --- | --- | --- | --- |
| **Outer shell** | `<Panel surface="elevated">` | `--nb-paper-background-primary` | `500` | `L` (`dockGap=12`, `100%` radius) | `header4` | `M` |
| **Inner module** | `<Panel>` *(default, no prop)* | `--nb-background-primary` | `200` | `M` (`dockGap=8`, `72%` radius) | `header5` | `S` |
| **Recessed well** | `<Panel surface="subtle">` *(or auto inside `default`)* | `--nb-background-secondary-default` | `200` | `S` (`dockGap=6`, `55%` radius) | `header6` | `S` |

```jsx
<Panel
  surface="elevated"
  title="Nebula Command"
  headerActions={
    <PanelActionGroup
      items={[
        {id: 'alerts', label: 'Alerts', icon: <BellIcon aria-hidden="true"/>, iconOnly: true},
        {id: 'share', label: 'Share', icon: <ShareIcon aria-hidden="true"/>},
        {id: 'export', label: 'Export', icon: <ArrowDownTrayIcon aria-hidden="true"/>, variant: 'outlined'},
      ]}
    />
  }
  leftSideActions={
    <PanelActionGroup
      orientation="vertical"
      items={[
        {id: 'telemetry', label: 'Telemetry', icon: <SignalIcon aria-hidden="true"/>, iconOnly: true, variant: 'filled', rounded: 'L'},
        {id: 'config', label: 'Config', icon: <Cog6ToothIcon aria-hidden="true"/>, iconOnly: true, rounded: 'L'},
      ]}
    />
  }
  footerActions={
    <PanelActionGroup
      compactMax={2}
      items={[
        {id: 'reset', label: 'Reset', variant: 'outlined', onClick: reset},
        {id: 'commit', label: 'Commit', rightIcon: <ArrowRightIcon aria-hidden="true"/>, variant: 'filled', onClick: save},
      ]}
    />
  }
>
  {/* Auto default (outline 200, size M, header5, S actions) */}
  <Panel title="Propulsion & Trim">
    {moduleContent}
    {/* Auto steps down to subtle (outline 200, size S, header6) */}
    <Panel flat title="Telemetry Readout">
      {readout}
    </Panel>
  </Panel>
</Panel>
```

> **Outline, Title & Nesting rules**:
> - Prefer the default neutral `outline="500"` (and `outline="200"` on nested panels); reserve `accentBorder` sparingly for focused `Dialog` modals or a single hero/alert panel.
> - Prefer `titlePlacement="outside"` (default); use `'inside'` only for compact cards.
> - Inside an outer sculpted page shell, use sculpted inner `Panel`s (`surface="default"`, `outline="200"`) for distinct titled/actioned modules, and keep `Panel` flat (`surface="default"`, `outline="200"`, no bays) for passive field groups or readouts.

### Panel props

| Prop | Default | Purpose |
| --- | --- | --- |
| `title` | — | Panel title (`string` auto-renders as `Text header4` for `L`, `header5` for `M`, and `header6` for `S`, identically in scooped and flat modes; custom `ReactNode` also accepted). Deprecated alias `renderTitle` still works. |
| `surface` | `'default'` (auto steps down: `elevated → default → subtle`) | Single hierarchy tier prop (`'elevated' \| 'default' \| 'subtle'`). Automatically sets `outline`, `size`, title scale, and action button size. |
| `outline` | from `surface` (`'500'` for `elevated`, `'200'` for `default`/`subtle`) | Border weight override: `'50' \| '200' \| '500' \| '700'`. |
| `size` | from `surface` (`'L'` / `'M'` / `'S'`) | Concentric geometry preset override controlling `dockGap` (`12/8/6px`), scoop/corner radius (`100%/72%/55%` of `--nb-scoop-base-r`), body padding (`24/16/14px`), and title scale (`header4/5/6`). |
| `renderActions` | — | Optional inline footer action row inside a flat panel. For sculpted panels, use `footerActions`. |
| `scooped` | `true` | Render the sculpted SVG hull (`false` opts into flat CSS hierarchy mode). |
| `flat` | `false` | Opt into flat CSS hierarchy mode (alias for `scooped={false}`). |
| `titlePlacement` | `'outside'` | `'outside'` carves a symmetric concave bay for `title`; `'inside'` keeps the hull roof at full top height across `title` and cuts only around `headerActions`. |
| `bayOutset` | `0` | Outward protrusion in px for docked action bays (`0` = pixel-flush with the hull perimeter). |
| `headerActions` | — | Top-right action bay (auto-enables sculpted hull). |
| `leftSideActions` | — | Left vertical flank (navigation decks, `rounded="L"`). |
| `rightSideActions` | — | Right vertical flank (quick utilities, `rounded="R"`). |
| `collapseSideActions` | `true` | When `true` and panel width is `sm` or smaller (`< 768px`), removes flank bays and folds their actions into `headerActions`'s three-dots overflow menu. |
| `footerActions` | — | Bottom action bay (aligned by `footerAlign`). |
| `footerAlign` | `'right'` | `'right'` or `'left'`. |
| `accentBorder` | `false` | Emphasizes the continuous SVG hull border in `--nb-primary-500`. |
| `cornerRadius` | preset `--nb-scoop-base-r` | Explicit uniform compass radius (in px) shared across every outer corner, convex shoulder, and concave fillet. |
| `as` | `'div'` | Semantic root element (`'div' \| 'section' \| 'article' \| 'form'`). Passing `as="form"` (or `onSubmit`) wraps both body content and `footerActions` in a `<form>` so footer submit buttons submit natively. |
| `onSubmit` | — | Form submit handler (auto-renders the panel root as `<form>`). |
| `interactive` | `false` | Makes the entire panel clickable and keyboard-accessible (`role="button"`, `tabIndex={0}`, hover/focus ring) for selectable cards. |
| `dockGap` | `12` | Air gap in px between the hull walls and docked action bays. |

### PanelActionGroup props

- `items: PanelActionItem[]` — `{ id, label, icon?, rightIcon?, variant?, rounded?, iconOnly?, type?, disabled?, onClick? }`.
- `overflowItems?: PanelActionItem[]` — secondary actions that always live inside the three-dots overflow menu/sheet, merged with any compact-collapsed `items` and folded side actions so there is never more than one `⋯` trigger.
- `orientation`: `'horizontal'` (header/footer bays) or `'vertical'` (left/right flanks).
- `stackShape`: `'half-right'` (`- - >`, default), `'half-left'` (`< - -`), or `'pill'` (`< - - >`).
  Automatically enforces Nebula's horizontal button stacking grammar in both expanded and compact modes.
- `compactMax`: max visible actions when container width `< 640px` (defaults to `1` horizontal, `2` vertical); extras collapse automatically into a three-dots overflow `IconButton` with `menu` (which opens a bottom `Sheet` on mobile).
- `overflowLabel` / `overflowTitle`: accessible label and mobile sheet title for the overflow menu.

## Grid + GridItem (token-locked CSS Grid layout)

```jsx
{/* Fluid panel grid (auto-fit, 320px min track, 24px gap) */}
<Grid columns="auto-fit" minColumn="M" gap={6} align="start">
  <Panel surface="default" outline="200">…</Panel>
  <Panel surface="default" outline="200">…</Panel>
</Grid>

{/* 12-column container-responsive console */}
<Grid columns={{base: 1, md: 12}} gap={5}>
  <GridItem colSpan="full">…</GridItem>
  <GridItem colSpan={{base: 1, md: 8}}>…</GridItem>
  <GridItem colSpan={{base: 1, md: 4}}>…</GridItem>
</Grid>
```

### Grid props

| Prop | Default | Purpose |
| --- | --- | --- |
| `columns` | `'auto-fit'` | `'auto-fit' \| 'auto-fill'`, explicit count (`1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 12`), or responsive map `{ base, sm, md, lg, xl }`. |
| `minColumn` | `'M'` | Fluid minimum track width derived from `--nb-10`: `'S'` (`224px`), `'M'` (`320px`), `'L'` (`416px`). |
| `gap` | `5` | Token-locked gap (`0`–`10` → `--nb-0`…`--nb-10`). Default `5` (`16px`). |
| `rowGap` / `columnGap` | — | Optional per-axis spacing token overrides (`0`–`10`). |
| `padding` | — | Optional inner padding from Nebula's spacing scale (`0`–`10`). |
| `align` / `justify` | `'stretch'` | Track alignment (`'start' \| 'center' \| 'end' \| 'stretch'`). |
| `fullHeight` | `false` | Stretches the grid and its rows to fill available parent height (e.g. a viewport-sized `Panel`), while preserving overflow scrolling when content is taller. |
| `responsive` | `'container'` | `'container'` evaluates breakpoints via `@container` (`640 / 768 / 1024 / 1280px`) against the enclosing `Panel`; `'viewport'` uses `@media`. |
| `as` | `'div'` | Semantic HTML container element (`div`, `section`, `article`, `main`, `ul`, etc.). |

### GridItem props

| Prop | Default | Purpose |
| --- | --- | --- |
| `colSpan` | — | Column span (`1`–`12` or `'full'` for `1 / -1`) or responsive map `{ base, sm, md, lg, xl }`. |
| `rowSpan` | — | Row span (`1`–`6`). Pair with `subgrid="rows"` for aligned sibling cards. |
| `colStart` | — | Explicit starting column line (`1`–`12`). |
| `subgrid` | `false` | `true \| 'rows' \| 'columns' \| 'both'` — progressive CSS Subgrid with same-cascade fallback. |
| `alignSelf` / `justifySelf` | — | Per-item alignment within its grid cell. |
| `as` | `'div'` | Semantic HTML element (`div`, `section`, `article`, `aside`, `li`, etc.). |

## Horizon

```jsx
<Horizon mode="orbital" backdrop/>
<Horizon mode="solar" inverse aria-hidden="true"/>
<Horizon mode="telemetry" scanning aria-hidden="true"/>
```

- Decorative receding-line SVG band. Always pass `aria-hidden="true"` when purely decorative (`backdrop` sets it automatically).
- **Full-width / app-shell backdrop (`backdrop`)**: pass `<Horizon mode="orbital" backdrop />` behind a viewport-bounded `Panel` (`z-index: 1`, `height: calc(100dvh - …)` whose `.nb-panel__body` scrolls internally). `backdrop` renders a fixed full-bleed background reaching `50dvh` with horizontal bleed on mobile and desktop and progressive bottom-to-center line thickness — never hand-roll fixed positioning divs or cram `Horizon` inside narrow cards.
- `mode`:
  - `'orbital'` *(default)* — planetary horizon curvature driven by `curvature` (default `42`).
  - `'solar'` — 1970s chromatic warm-palette decay across receding bands.
  - `'telemetry'` — animated oscilloscope scan wave (`scanning={true}` by default).
  - `'classic'` — original v0.3 flat monochrome receding stripes.
- Layout & tuning: `inverse` (bottom-up), `numLines` (15), `lineThickness` (13),
  `distance` (15), `distanceGrowthFactor` (1.2), `thicknessDecayFactor` (0.9),
  `color` (optional CSS var override), `width`, `height`.
