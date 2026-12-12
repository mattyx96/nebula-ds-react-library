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

## A page = one ScoopedPanel

```jsx
<ScoopedPanel
  tabTitle={<Text component="span" variant="header5">Ship Status</Text>}
  badge="NOMINAL"
  headerActions={
    <ScoopActionGroup
      items={[
        {id: 'alerts', label: 'Alerts', icon: <BellIcon/>, iconOnly: true},
        {id: 'export', label: 'Export', variant: 'outlined', onClick: exportLog},
      ]}
    />
  }
  leftSideActions={
    <ScoopActionGroup
      orientation="vertical"
      items={[
        {id: 'telemetry', label: 'Telemetry', icon: <SignalIcon/>, iconOnly: true, variant: 'filled', rounded: 'L'},
        {id: 'settings', label: 'Settings', icon: <Cog6ToothIcon/>, iconOnly: true, rounded: 'L'},
      ]}
    />
  }
  footerActions={
    <ScoopActionGroup
      items={[
        {id: 'back', label: 'Back', onClick: goBack},
        {id: 'save', label: 'Save changes', variant: 'filled', onClick: save},
      ]}
    />
  }
>
  {children}
</ScoopedPanel>
```

- Use `ScoopedPanel` for the page or workspace hull (`FramePanel` and
  `FrameConnector` were removed in 2.0).
- `titlePlacement="outside"` (default) carves a clean concave bay for `tabTitle`
  symmetric with `headerActions`. Set `titlePlacement="inside"` when the title
  should live inside a full-height hull roof.
- Use `leftSideActions` (navigation) and/or `rightSideActions` (quick utilities)
  independently. Wrap bay items in `ScoopActionGroup` so compact widths
  (`< 560px`) automatically collapse extra items into a three-dots overflow
  `Menu` / mobile `Sheet` while preserving pill / half-pill stacking.
- Full working reference: `examples/app-shell/AppShellExample.tsx` and
  Storybook **Recipes / Scooped Workspace**.

## Horizontal button stacking

Adjacent horizontal buttons must form a full pill (`< - - >`) or half-pill
(`- - >` or `< - -`) using `rounded="Default" | "R" | "L"`:

```jsx
{/* Half-pill footer stack: - - > */}
<div className="nb-scooped-panel__bay-row">
  <Button variant="standard" size="S" text="Cancel"/>
  <Button variant="filled" size="S" rounded="R" text="Save"/>
</div>

{/* Full-pill toolbar stack: < - - > */}
<div className="nb-scooped-panel__bay-row">
  <Button variant="standard" size="S" rounded="L" text="Prev"/>
  <Button variant="standard" size="S" text="Today"/>
  <Button variant="standard" size="S" rounded="R" text="Next"/>
</div>
```

Never point a rounded cap inward into a sibling (`> - -`, `- > -`, `> > >`).

## A card / hierarchy section = Panel

```jsx
<Panel
  surface="default"
  outline="200"
  renderTitle={<Text component="h6" variant="header6">Telemetry Module</Text>}
  renderActions={<Button type="submit" rounded="R">Sign in</Button>}
>
  {fields}
</Panel>
```

- `Panel` (deprecated alias `Paper`) has uniform clean corners (`round` was
  removed in 2.0) and uses background elevation (`surface="default | subtle | elevated"`)
  plus hairline borders (`outline="50 | 200 | 500 | 700"`, default `'200'`) to
  structure hierarchy inside a `ScoopedPanel` or page.
- Inside a `ScoopedPanel` (which already sits on the secondary surface), use
  `surface="default"` for crisp nested module cards. On a bare page background,
  use `surface="elevated"` or `surface="subtle"`.

## Forms & feedback wiring

- Group fields inside a `<form noValidate>` wrapping a `Panel` (or inside a
  `ScoopedPanel` workspace).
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

- **`ScoopActionGroup`** auto-collapses secondary actions into a three-dots
  overflow `Menu` / bottom `Sheet` below `560px` container width.
- **`Menu` / `<Button menu={...} />`** switches from a popover dropdown to a
  bottom `Sheet` on mobile (`mode="auto"`, the default). Do not build your own
  `useBreakpoint` wrapper around `Menu` and `Sheet`.
- **`useBreakpoint()`** returns `{current, isDesktop, isMobile, isTablet}`
  when your *own* layout needs to branch (e.g. grid columns).
