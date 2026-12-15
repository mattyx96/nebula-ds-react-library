# Frame & layout

> **2.0 note**: `FramePanel` and `FrameConnector` were removed in Nebula 2.0
> and replaced by the unified **`Panel`** + **`PanelActionGroup`**. `Panel`'s
> oversized bottom-left `round="lg" | "xs"` prop was also removed in favour of
> uniform corners and explicit `surface` hierarchy.

## Panel + PanelActionGroup (unified flat card + sculpted SVG hull)

`Panel` automatically adapts between two modes:
- **Flat hierarchy mode (pure CSS fast-path, zero `ResizeObserver`/SVG)**:
  when no carved bay or hull props are passed — ideal for nested module cards
  inside a sculpted console (`surface="default"`, `outline="200"`).
- **Sculpted SVG hull mode (auto-engaged)**: activates whenever you pass any of
  `headerActions`, `leftSideActions`, `rightSideActions`, `footerActions`,
  `titlePlacement`, `accentBorder`, `cornerRadius`, `bayOutset`, or `scooped`.

```jsx
<Panel
  title="Nebula Command"
  titlePlacement="outside"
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
  rightSideActions={
    <PanelActionGroup
      orientation="vertical"
      items={[
        {id: 'bookmark', label: 'Bookmark', icon: <BookmarkIcon aria-hidden="true"/>, iconOnly: true, rounded: 'R'},
      ]}
    />
  }
  footerActions={
    <PanelActionGroup
      items={[
        {id: 'reset', label: 'Reset', onClick: reset},
        {id: 'commit', label: 'Commit', icon: <ArrowRightIcon aria-hidden="true"/>, variant: 'filled', onClick: save},
      ]}
    />
  }
>
  <Panel surface="default" outline="200" title="Propulsion & Trim">
    {moduleContent}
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
| `title` | — | Panel title (`string` auto-renders as `Text header6` in flat mode or `Text header5` in sculpted mode; custom `ReactNode` also accepted). Deprecated alias `renderTitle` still works. |
| `surface` | `'default'` (flat) / `'elevated'` (sculpted) | Background hierarchy layer: `'default'`, `'subtle'`, or `'elevated'`. |
| `outline` | `'200'` (flat) / `'500'` (sculpted) | Border weight: `'50' \| '200' \| '500' \| '700'`. |
| `renderActions` | — | Optional inline footer action row inside a flat panel. For sculpted panels, use `footerActions`. |
| `scooped` | auto | Force sculpted SVG hull even when no bay props are passed. |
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
| `dockGap` | `12` | Air gap in px between the hull walls and docked action bays. |

### PanelActionGroup props

- `items: PanelActionItem[]` — `{ id, label, icon?, variant?, rounded?, iconOnly?, onClick? }`.
- `orientation`: `'horizontal'` (header/footer bays) or `'vertical'` (left/right flanks).
- `stackShape`: `'half-right'` (`- - >`, default), `'half-left'` (`< - -`), or `'pill'` (`< - - >`).
  Automatically enforces Nebula's horizontal button stacking grammar in both expanded and compact modes.
- `compactMax`: max visible actions when container width `< 560px` (defaults to `1` horizontal, `2` vertical); extras collapse automatically into a three-dots overflow `IconButton` with `menu` (which opens a `Sheet` on mobile).
- `overflowLabel` / `overflowTitle`: accessible label and mobile sheet title for the overflow menu.

## Horizon

```jsx
<Horizon aria-hidden="true"/>
<Horizon mode="solar" inverse aria-hidden="true"/>
<Horizon mode="telemetry" scanning aria-hidden="true"/>
```

- Decorative receding-line SVG band. Always pass `aria-hidden="true"` when purely decorative.
- **Full-width / full-screen usage**: place `Horizon` (`mode="orbital"`) in the
  background of full-page app shells (`position: fixed; inset-inline: 0; bottom: 0;
  z-index: 0; pointer-events: none; opacity: 0.16;`) behind a viewport-bounded
  `Panel` (`z-index: 1`, `height: calc(100dvh - …)` whose `.nb-panel__body`
  scrolls internally) — never inside narrow cards. Works out of the box
  (`width: 100%; height: auto`) with no `height` prop required, and enforces
  clear gaps between every horizon shade.
- `mode`:
  - `'orbital'` *(default)* — planetary horizon curvature driven by `curvature` (default `42`).
  - `'solar'` — 1970s chromatic warm-palette decay across receding bands.
  - `'telemetry'` — animated oscilloscope scan wave (`scanning={true}` by default).
  - `'classic'` — original v0.3 flat monochrome receding stripes.
- Layout & tuning: `inverse` (bottom-up), `numLines` (15), `lineThickness` (13),
  `distance` (15), `distanceGrowthFactor` (1.2), `thicknessDecayFactor` (0.9),
  `color` (optional CSS var override), `width`, `height`.
