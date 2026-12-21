# Composition

How Nebula components snap together into screens. Every example uses only
public exports from `'nebula-ds-react-library'`.

## Provider order (fixed)

```jsx
<ThemeProvider theme="light" stylePreset="apollo-ceramic" target="document">
  <FlashProvider>
    <ToastProvider>
      <App/>
    </ToastProvider>
  </FlashProvider>
</ThemeProvider>
```

- Always this nesting: `ThemeProvider` outermost (with `target="document"` for
  whole-page apps so `<html>` and portalled dialogs/menus/toasts inherit both
  `data-nb-theme` and `data-nb-style`), then `FlashProvider`, then
  `ToastProvider`.
- `useFlash()` throws outside `FlashProvider` by design.
- Omit `ThemeProvider` only if you want light Apollo Ceramic defaults everywhere.

## A page / console = one sculpted Panel

```jsx
<Panel
  title="Ship Status"
  headerActions={
    <PanelActionGroup
      items={[
        {id: 'alerts', label: 'Alerts', icon: <BellIcon/>, iconOnly: true},
        {id: 'export', label: 'Export', variant: 'outlined', onClick: exportLog},
      ]}
    />
  }
  leftSideActions={
    <PanelActionGroup
      orientation="vertical"
      items={[
        {id: 'telemetry', label: 'Telemetry', icon: <SignalIcon/>, iconOnly: true, variant: 'filled', rounded: 'L'},
        {id: 'settings', label: 'Settings', icon: <Cog6ToothIcon/>, iconOnly: true, rounded: 'L'},
      ]}
    />
  }
  footerActions={
    <PanelActionGroup
      items={[
        {id: 'back', label: 'Back', onClick: goBack},
        {id: 'save', label: 'Save changes', variant: 'filled', onClick: save},
      ]}
    />
  }
>
  {children}
</Panel>
```

- `Panel` is Nebula 2.0's **unified container** (`FramePanel` and
  `FrameConnector` were removed in 2.0). Use the **Panel Hierarchy Ladder**:
  `<Panel surface="elevated">` for outer page shells (`outline="500"`, `size="L"`,
  `header4`, `M` actions), bare `<Panel>` for inner modules (`default`,
  `outline="200"`, `size="M"`, `header5`, `S` actions), and `<Panel surface="subtle">`
  (or auto-stepped inside a `default` panel) for recessed wells (`outline="200"`,
  `size="S"`, `header6`). Pass `flat` (or `scooped={false}`) when you want a
  flat rectangle without changing background, outline, size, or title scale.
- `titlePlacement="outside"` (default) carves a clean concave bay for `title`
  symmetric with `headerActions` — prefer `'outside'` by default, and use
  `'inside'` only when a compact card cannot afford the outside step.
- Prefer the default neutral `outline="500"` (or `outline="200"` on nested
  modules); reserve `accentBorder` sparingly for focused modal `Dialog`s or a
  single highlighted hero/alert panel.
- Inside a sculpted page shell, use sculpted inner `Panel`s (`surface="default"`,
  `outline="200"`) for distinct titled/actioned modules, and flat `Panel`s for
  passive field groups or readouts.
- **Form Panels**: when a `Panel` hosts a form, use `<Panel as="form" onSubmit={handleSubmit} footerActions={<PanelActionGroup items={[{id: 'submit', type: 'submit', variant: 'filled', label: 'Save'}]} />}>` so the primary submit action docks into the sculpted footer bay instead of floating inside the form body.
- **Clickable Cards**: for selectable list items (e.g. a notes directory), pass `interactive` + `onClick` on `<Panel flat interactive onClick={...}>` and render `<Text>` inside — never make only a text `Button` clickable inside a static panel.
- **Viewport-sized App Shell + Background `Horizon`**: give full-page app
  shells a viewport-bounded height (`style={{height: 'calc(100dvh - …)'}}`) so
  bays stay pinned to the hull while `.nb-panel__body` scrolls internally. Render
  `<Horizon mode="orbital" backdrop />` behind the shell (`z-index: 1`) — `backdrop`
  handles fixed positioning, `50dvh` height, horizontal bleed, and progressive
  line thickness automatically.
- Use `leftSideActions` (navigation) and/or `rightSideActions` (quick utilities)
  independently. Always wrap bay actions in `PanelActionGroup` (using
  `overflowItems` for secondary actions that always sit in `⋯`) — never place a
  standalone `<Menu iconOnly>` inside a bay. On compact widths (`< 640px`),
  `PanelActionGroup` defaults to `compactMax={1}` (showing 1 visible action +
  one `⋯` bottom `Sheet` trigger; do not override `compactMax={2}` on mobile
  footers). Below `sm` (`< 768px`), `collapseSideActions` (`true` by default)
  automatically folds flank actions into the header's single `⋯` bottom `Sheet`.
- Full working references: `examples/app-shell/AppShellExample.tsx`,
  `examples/todo-app/TodoAppExample.tsx`,
  `examples/expense-tracker/ExpenseTrackerExample.tsx`,
  `examples/notes-app/NotesAppExample.tsx`, and Storybook **Recipes / Scooped
  Workspace**.

## Grid layout (`Grid` & `GridItem`)

Use `Grid` + `GridItem` instead of ad-hoc CSS grids so gaps and breakpoints stay
locked to Nebula's spacing tokens (`0`–`10` → `--nb-0`…`--nb-10`) and adapt to
enclosing `Panel` widths via CSS container queries:

```jsx
{/* Fluid panel grid (auto-fit, 320px min track, 24px gap) */}
<Grid columns="auto-fit" minColumn="M" gap={6}>
  <Panel surface="default" outline="200">...</Panel>
  <Panel surface="default" outline="200">...</Panel>
</Grid>

{/* 12-column container-responsive console */}
<Grid columns={{base: 1, md: 12}} gap={5}>
  <GridItem colSpan={{base: 1, md: 8}}>...</GridItem>
  <GridItem colSpan={{base: 1, md: 4}}>...</GridItem>
</Grid>
```

- `minColumn`: `'S'` (224 px), `'M'` (320 px, default), `'L'` (416 px).
- `responsive`: `'container'` (default, `@container` at `640 / 768 / 1024 / 1280px`)
  or `'viewport'` (`@media`).
- `GridItem` supports responsive `colSpan` (`1`–`12` | `'full'`), `rowSpan`,
  `colStart`, and `subgrid="rows" | "columns" | "both"`.

## Horizontal button stacking

Adjacent horizontal buttons must form a full pill (`< - - >`) or half-pill
(`- - >` or `< - -`) using `rounded="Default" | "R" | "L"`:

```jsx
{/* Half-pill footer stack: - - > */}
<div className="nb-panel__bay-row">
  <Button variant="standard" size="S" text="Cancel"/>
  <Button variant="filled" size="S" rounded="R" text="Save"/>
</div>

{/* Full-pill toolbar stack: < - - > */}
<div className="nb-panel__bay-row">
  <Button variant="standard" size="S" rounded="L" text="Prev"/>
  <Button variant="standard" size="S" text="Today"/>
  <Button variant="standard" size="S" rounded="R" text="Next"/>
</div>
```

Never point a rounded cap inward into a sibling (`> - -`, `- > -`, `> > >`).

## Nested module cards = flat Panel

```jsx
<Panel
  surface="default"
  outline="200"
  title="Telemetry Module"
>
  {fields}
</Panel>
```

- When no bay/hull props are passed, `Panel` renders as a zero-overhead flat
  CSS surface with uniform clean corners (`round` was removed in 2.0) and
  explicit background elevation (`surface="default | subtle | elevated"`) plus
  hairline borders (`outline="50 | 200 | 500 | 700"`, default `'200'`).
- **Nesting rule**: scoop only the outer shell/console; keep nested `Panel`
  cards flat (`surface="default"`, `outline="200"`). Do not nest sculpted hulls
  inside sculpted hulls.

## Forms & feedback wiring

- Wrap forms in `<form noValidate>` around a sculpted `Panel` (putting Submit +
  Reset/Clear in `footerActions`) with flat nested `Panel` (`surface="default"`)
  sections for field groups.
- Keep `variant="filled"` for the primary submit button (`type="submit"`).
  Always pass `variant="standard"` on `Select` inside forms and toolbars so the
  dropdown trigger does not compete with the primary CTA.
- Inline errors: `Input` renders its `errors: string[]`; `Select`, `Checkbox`,
  `RadioGroup` take `invalid` and you render a `<Text variant="body3">` line
  next to them.
- For hardware/preference controls, prefer `Switch` (on/off rocker),
  `SegmentedControl` (2–4 mutually exclusive modes), and `Slider` (stepped or
  continuous range).
- On submit result, call **both**:

```jsx
flash('error');
toast.error({title: 'Cannot save', description: 'Check the highlighted fields.'});
// or on success:
flash('success');
toast.success({title: 'Saved', description: 'Changes have been persisted.'});
```

## Responsive behaviour & button menus

- **`PanelActionGroup`** auto-collapses secondary actions into a three-dots
  overflow `Menu` / bottom `Sheet` below `560px` container width.
- **`Menu` / `<Button menu={...} />`** switches from a popover dropdown to a
  bottom `Sheet` on mobile (`mode="auto"`, the default). Do not build your own
  `useBreakpoint` wrapper around `Menu` and `Sheet`.
- **`useBreakpoint()`** returns `{current, isDesktop, isMobile, isTablet}`
  when your *own* layout needs to branch (e.g. grid columns).
