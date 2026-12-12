# Frame & layout

> **2.0 note**: `FramePanel` and `FrameConnector` were removed in Nebula 2.0
> and replaced by the unified sculpted SVG hull `ScoopedPanel` + `ScoopActionGroup`.
> `Panel`'s oversized bottom-left `round="lg" | "xs"` prop was also removed in
> favour of uniform corners and explicit `surface` hierarchy.

## ScoopedPanel + ScoopActionGroup (the page / workspace hull)

```jsx
<ScoopedPanel
  tabTitle={<Text component="span" variant="header5">Nebula Command</Text>}
  badge="TELEMETRY"
  titlePlacement="outside"
  headerActions={
    <ScoopActionGroup
      items={[
        {id: 'alerts', label: 'Alerts', icon: <BellIcon aria-hidden="true"/>, iconOnly: true},
        {id: 'share', label: 'Share', icon: <ShareIcon aria-hidden="true"/>},
        {id: 'export', label: 'Export', icon: <ArrowDownTrayIcon aria-hidden="true"/>, variant: 'outlined'},
      ]}
    />
  }
  leftSideActions={
    <ScoopActionGroup
      orientation="vertical"
      items={[
        {id: 'telemetry', label: 'Telemetry', icon: <SignalIcon aria-hidden="true"/>, iconOnly: true, variant: 'filled', rounded: 'L'},
        {id: 'config', label: 'Config', icon: <Cog6ToothIcon aria-hidden="true"/>, iconOnly: true, rounded: 'L'},
      ]}
    />
  }
  rightSideActions={
    <ScoopActionGroup
      orientation="vertical"
      items={[
        {id: 'bookmark', label: 'Bookmark', icon: <BookmarkIcon aria-hidden="true"/>, iconOnly: true, rounded: 'R'},
      ]}
    />
  }
  footerActions={
    <ScoopActionGroup
      items={[
        {id: 'reset', label: 'Reset', onClick: reset},
        {id: 'commit', label: 'Commit', icon: <ArrowRightIcon aria-hidden="true"/>, variant: 'filled', onClick: save},
      ]}
    />
  }
>
  {body}
</ScoopedPanel>
```

### ScoopedPanel props

| Prop | Default | Purpose |
| --- | --- | --- |
| `tabTitle` | — | Top-left title node (shares the top row with `headerActions` whenever width allows). |
| `titlePlacement` | `'outside'` | `'outside'` carves a symmetric concave bay for the title; `'inside'` keeps the hull roof at full top height across the title and cuts only around `headerActions`. |
| `badge` | — | Compact status pill next to `tabTitle`. |
| `headerActions` | — | Top-right action bay. |
| `leftSideActions` | — | Left vertical flank (navigation decks, `rounded="L"`). |
| `rightSideActions` | — | Right vertical flank (quick utilities, `rounded="R"`). |
| `footerActions` | — | Bottom action bay (aligned by `footerAlign`). |
| `footerAlign` | `'right'` | `'right'` or `'left'`. |
| `accentBorder` | `false` | Emphasizes the continuous SVG hull border in `--nb-primary-500`. |
| `cornerRadius` | preset `--nb-scoop-base-r` | Explicit uniform compass radius (in px) shared across every outer corner, convex shoulder, and concave fillet. |
| `dockGap` | `12` | Air gap in px between the hull walls and docked action bays. |

### ScoopActionGroup props

- `items: ScoopActionItem[]` — `{ id, label, icon?, variant?, rounded?, iconOnly?, onClick? }`.
- `orientation`: `'horizontal'` (header/footer bays) or `'vertical'` (left/right flanks).
- `stackShape`: `'half-right'` (`- - >`, default), `'half-left'` (`< - -`), or `'pill'` (`< - - >`).
  Automatically enforces Nebula's horizontal button stacking grammar in both expanded and compact modes.
- `compactMax`: max visible actions when container width `< 560px` (defaults to `1` horizontal, `2` vertical); extras collapse automatically into a three-dots overflow `IconButton` with `menu` (which opens a `Sheet` on mobile).
- `overflowLabel` / `overflowTitle`: accessible label and mobile sheet title for the overflow menu.

## Panel (hierarchy card; deprecated alias `Paper`)

```jsx
<Panel
  surface="default"
  outline="200"
  renderTitle={<Text component="h6" variant="header6">Propulsion & Trim</Text>}
  renderActions={<Button type="submit" rounded="R">Save</Button>}
>
  {content}
</Panel>
```

- Uniform clean border radius (`round` was removed in 2.0).
- `surface`: `'default'` (primary page background — ideal inside a `ScoopedPanel`),
  `'subtle'` (soft recessed tint), or `'elevated'` (lifted card on a bare page).
- `outline`: `'50' | '200'` (default) `| '500' | '700'` — hairline or accent border weight.
- `renderTitle`: header above the card body (use `<Text component="h6" variant="header6">`).
- `renderActions`: footer row inside the panel.

## Horizon

```jsx
<Horizon aria-hidden="true"/>
<Horizon mode="solar" inverse aria-hidden="true"/>
<Horizon mode="telemetry" scanning aria-hidden="true"/>
```

- Decorative receding-line SVG band. Always pass `aria-hidden="true"` when purely decorative.
- `mode`:
  - `'orbital'` *(default)* — planetary horizon curvature driven by `curvature` (default `42`).
  - `'solar'` — 1970s chromatic warm-palette decay across receding bands.
  - `'telemetry'` — animated oscilloscope scan wave (`scanning={true}` by default).
  - `'classic'` — original v0.3 flat monochrome receding stripes.
- Layout & tuning: `inverse` (bottom-up), `numLines` (15), `lineThickness` (13),
  `distance` (15), `distanceGrowthFactor` (1.2), `thicknessDecayFactor` (0.9),
  `color` (optional CSS var override), `width`, `height`.
