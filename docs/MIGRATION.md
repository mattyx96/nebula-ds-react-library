# Nebula Design System — Migration Guide (v0.3 → v2.0)

Nebula 2.0 is a **major visual and architectural upgrade**. Updating
`nebula-ds-react-library` brings the **Apollo Ceramic** visual system, unified
sculpted + flat `Panel` containers, frosted modals, Minimal LCARS Elbow
toasts, tactile hardware controls (`Switch`, `SegmentedControl`, `Slider`),
repaired fluid typography, and corrected `IconButton` optical centering
straight into every consuming product.

Because 2.0 removes legacy `FramePanel` and `FrameConnector` and changes
several defaults, follow this guide when upgrading from `0.3.x`.

---

## 1. Visual Default & Style Presets (`ThemeProvider`)

### What changed
- **Apollo Ceramic** is now the default visual preset shipped in
  `nebula-ds-react-library/style`:
  - Fonts: `Michroma` (sci-fi display) + `Instrument Sans` (clean UI & body) + `Fragment Mono` (telemetry)
  - Palette: warm alabaster (`#F4F2EC`) light & deep anodized slate (`#1B1D20`) dark
  - Control heights: `S 36px / M 46px / L 56px` (down from `43 / 59 / 69px`)
- `ThemeProvider` and `useTheme()` now expose `stylePreset` / `setStylePreset`
  with four built-in presets:
  - `'apollo-ceramic'` *(default)*
  - `'bauhaus-74'` (`Space Grotesk` + `Space Mono`)
  - `'gemini-orbital'` (`Exo 2` + `Space Mono`)
  - `'classic'` *(original v0.3 bone & charcoal tokens, with all UX fixes applied)*

### Action required
1. **Load `Michroma`, `Instrument Sans`, and `Fragment Mono`** in your app's `<head>` (plus `Space Grotesk`, `Space Mono`, `Exo 2`, `Orbitron`, `Roboto Mono` if you plan to use those presets):

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Fragment+Mono:ital@0;1&family=Instrument+Sans:wght@400;500;600;700&family=Michroma&display=swap"
  rel="stylesheet"
/>
```

2. **Want to keep the v0.3 bone palette while migrating gradually?** Pass
   `stylePreset="classic"` to your root `ThemeProvider`:

```tsx
<ThemeProvider theme="light" stylePreset="classic" target="document">
  {children}
</ThemeProvider>
```

---

## 2. Breaking Removal: `FramePanel` & `FrameConnector` → Unified `Panel`

`FramePanel`, `FrameConnector`, and `FrameConnectorNode` have been **removed**
in favor of the unified **`Panel`** and **`PanelActionGroup`**.

`Panel` runs in two modes automatically:
- **Flat hierarchy card (pure CSS fast-path)**: default when no bay/hull props
  are passed (`surface="default | subtle | elevated"`, `outline="50 | 200 | 500 | 700"`).
- **Sculpted SVG hull (auto-engaged)**: activates automatically when you pass
  `headerActions`, `leftSideActions`, `rightSideActions`, `footerActions`,
  `titlePlacement`, `accentBorder`, `cornerRadius`, `bayOutset`, or `scooped`.

### Prop mapping

| v0.3 `FramePanel` prop | v2.0 `Panel` prop | Notes |
| --- | --- | --- |
| `title` / `renderTitle` | `title` (+ optional `titlePlacement`) | `titlePlacement` defaults to `'outside'`; pass `'inside'` to keep the title under the raised roof |
| `renderHeader` | `headerActions` | Docked top-right on the same row as `title` |
| `renderSide` | `leftSideActions` / `rightSideActions` (+ `collapseSideActions`) | Independent left & right flank coves; below `sm` (`< 768px`) side actions fold into the header three-dots menu (`collapseSideActions` defaults to `true`) |
| `inverse` | *(removed)* | Put actions directly in `rightSideActions` / `footerAlign="left"` instead |
| `renderFooter` | `footerActions` (+ `footerAlign`) | Bottom-right by default |
| `renderSideHeader` | *(removed)* | Place compact utility controls in `headerActions` |
| *(none)* | `cornerRadius` / `dockGap` / `bayOutset` / `accentBorder` | Single uniform compass radius across all outer corners and concave fillets; optional `bayOutset` (`0` flush default) steps docked bays outside the hull edge |

### Before (v0.3)

```tsx
import {Button, FramePanel, IconButton} from 'nebula-ds-react-library';

<FramePanel
  title="Ship status"
  renderHeader={<Button size="S" variant="standard" text="Export" />}
  renderSide={<IconButton size="S" variant="standard" icon={<CogIcon />} aria-label="Settings" />}
  renderFooter={
    <>
      <Button size="S" variant="standard" text="Reset" />
      <Button size="S" variant="filled" rounded="R" text="Save" />
    </>
  }
>
  {content}
</FramePanel>;
```

### After (v2.0)

```tsx
import {
  Panel,
  PanelActionGroup,
} from 'nebula-ds-react-library';

<Panel
  title="Ship status"
  headerActions={
    <PanelActionGroup
      items={[{id: 'export', label: 'Export', variant: 'outlined', onClick: onExport}]}
    />
  }
  leftSideActions={
    <PanelActionGroup
      orientation="vertical"
      items={[{id: 'settings', label: 'Settings', icon: <CogIcon />, iconOnly: true, rounded: 'L'}]}
    />
  }
  footerActions={
    <PanelActionGroup
      items={[
        {id: 'reset', label: 'Reset', onClick: onReset},
        {id: 'save', label: 'Save', variant: 'filled', onClick: onSave},
      ]}
    />
  }
>
  {content}
</Panel>;
```

> **Note:** Lightweight inner cards simply use `<Panel surface="default" outline="200">`
> (pure CSS fast-path — no SVG hull unless bay/hull props are passed). Standalone
> `<FrameConnector divider />` bars can be replaced with standard hairline
> dividers (`border-top: var(--nb-border-0-5) solid var(--nb-background-accent-200)`).

---

## 3. Breaking Simplifications: `Panel` Surface Hierarchy & `rounded` Corners

### `Panel` (removed `round="lg" | "xs" | "no"`)
- Removed the oversized bottom-left `round` variants (`lg`, `xs`, `no`). Flat `Panel`
  cards now use uniform `var(--nb-border-radius-default)` corners and act as
  clean background hierarchy modules inside sculpted `Panel` shells.
- Added `surface?: 'default' | 'subtle' | 'elevated'` (default `'default'`) and
  defaulted `outline` to `'200'`.
- **Migration**: Remove `round="..."` from `<Panel>` / `<Paper>` (and `<Menu>`)
  and optionally pass `surface="default" | "subtle" | "elevated"`.

### `rounded` vocabulary (removed `RTop`, `RBottom`, `LTop`, `LBottom`; removed from `Checkbox` & `RadioGroup`)
- Streamlined `rounded` across `Button`, `IconButton`, `Input`, `Select`,
  `Menu`, `Sheet`, and `Dialog` to `'Default' | 'R' | 'L'`.
- Removed `rounded` from `Checkbox` (always a chamfered molded square) and
  `RadioGroup` (always a true molded circle) so the two controls stay visually
  unmistakable.
- **Migration**: Replace `RTop` / `RBottom` with `'R'` (or `'Default'` if
  inside a horizontal stack), replace `LTop` / `LBottom` with `'L'`, and drop
  any `rounded` prop from `<Checkbox>` / `<RadioGroup>`.

### `Button` & `IconButton` `menu` option + inset focus/hover rings
- Both `<Button menu={{ items, onSelect }} />` and
  `<IconButton menu={{ items, onSelect }} />` now accept a `menu` config so any
  button variant, size, rounded cap, icon, or disabled state can act directly
  as a responsive dropdown / mobile-sheet trigger.
- Resting, hover, active, and `:focus-visible` rings now render as `inset`
  `box-shadow`s so button layout boxes match their perceived dimensions
  pixel-for-pixel inside sculpted `Panel` bays and align cleanly beside
  `Input` and `Select`.
- `Menu` dropdowns now portal via `<Portal>` to `document.body`, escaping
  parent `Panel` bay stacking contexts cleanly.

---

## 4. Upgraded Components

### `Dialog`
- Now renders inside a sculpted `Panel` hull over a **center-luminous frosted
  backdrop** (`blur(22px)`) that matches both Light and Dark themes.
- Close trigger is now a real Nebula `<IconButton size="S" variant="standard" rounded="R" />`.
- **New optional props**: `titlePlacement` (`'outside' | 'inside'`),
  `footerActions`, `accentBorder` (default `true`), `cornerRadius`.
- Existing `open`, `defaultOpen`, `onOpenChange`, `title`, `description`,
  `trigger`, `text`, and `children` props continue to work. Move modal action
  rows from `children` into `footerActions` to dock them cleanly into the
  bottom-right cutout.

### `Toast`
- Upgraded to a **Minimal LCARS Elbow**: a constant-width `8px` concentric tone
  sweep (`r=20` outer / `r=12` inner) framing a flat elevated ceramic card, with
  optional inline Nebula `<Button size="S" variant="standard" rounded="R" />`
  action and a quiet dismiss trigger (`loading` pulses the elbow gently).
- `ToastProvider`, `Toaster`, `useToast()`, and `createToastStore()` keep the
  exact same API — no code changes required.
- Portalled viewports now forward both `data-nb-theme` and `data-nb-style`.

### `Input`
- Existing single-field `<Input />` usage is unchanged.
- **New optional props** for LCARS stacked command / search bars:
  - `action`: renders a paired `rounded="L"` input well + `8px` air gap + your
    `<Button size="M" rounded="R" />` end-cap.
  - `clearable` + `onClear`: renders an inline `×` clear button when non-empty.

```tsx
<Input
  label="Command Transceiver"
  value={command}
  onChange={(e) => setCommand(e.target.value)}
  clearable
  onClear={() => setCommand('')}
  action={
    <Button type="submit" size="M" variant="filled" rounded="R" text="Send" />
  }
/>
```

### `Horizon`
- **Breaking default change**: `mode` now defaults to `'orbital'` (planetary
  horizon curve) instead of flat stripes.
- Available modes: `'orbital' | 'solar' | 'telemetry' | 'classic'`.
- New props: `curvature` (default `42`), `scanning` (default `true`).
- Pass `mode="classic"` to restore v0.3 straight monochrome stripes.

---

## 5. New Exported Components

Nebula 2.0 adds three tactile Braun / LCARS hardware controls:

- **`Switch`**: detent rocker switch (`label`, `description`, `checked`,
  `defaultChecked`, `onCheckedChange`, `onLabel`, `offLabel`, `disabled`).
- **`SegmentedControl`**: gliding capsule rail (`label`, `options`, `value`,
  `defaultValue`, `onValueChange`, `disabled`).
- **`Slider`**: vernier detent fader (`label`, `value`, `defaultValue`, `min`,
  `max`, `step`, `unit`, `stops`, `onValueChange`, `disabled`).

---

## 6. New Design Language Rule: Horizontal Button Stacking

Adjacent buttons in a horizontal row must now form either a **full pill**
(`< - - - >`) or a **half-pill** (`- - - >` / `< - - -`):

```tsx
// ✅ Half-pill footer (- - >): secondary actions flat, primary filled on far right
<Button size="S" variant="standard" rounded="Default" text="Discard" />
<Button size="S" variant="standard" rounded="Default" text="Reset" />
<Button size="S" variant="filled" rounded="R" text="Commit" />

// ✅ Full pill toolbar (< - >)
<Button size="S" variant="standard" rounded="L" text="Info" />
<Button size="S" variant="outlined" rounded="Default" text="Warning" />
<Button size="S" variant="filled" rounded="R" text="Success" />
```

Never point a rounded cap inward toward an adjacent sibling button (`> - -`,
`- > -`, or `> > >`). See [`docs/DESIGN_LANGUAGE.md`](DESIGN_LANGUAGE.md) for
the full specification.

---

## 7. Accessibility Pass (WCAG 2.1 / 2.2 AA)

Nebula 2.0 includes a full WCAG 2.1 / 2.2 AA compliance pass across tokens,
keyboard navigation, screen-reader semantics, and motion safety:

- **Contrast across all 4 presets (Light & Dark)**:
  - Fixed invisible `classic` dark placeholders (`1.00:1` → `≥ 4.5:1`) and
    muted text (`2.07:1` → `≥ 4.5:1`).
  - Updated `bauhaus-74` light `filled` button ink to dark contrast
    (`#141517`, `4.98:1`).
  - Raised placeholder tokens across every preset above `4.5:1` and added
    `--nb-primary-accessible` for orange text/eyebrows on light ceramic.
- **Keyboard & ARIA**:
  - `SegmentedControl`: added roving `tabIndex` (`0` / `-1`) and
    `ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown` / `Home` / `End`
    navigation (skipping disabled options).
  - `Input`: wired `aria-describedby` to `helperText` and `errors`,
    `role="alert"` + `aria-live="polite"` on errors, `aria-hidden="true"` on the
    required `*`, and `:focus-visible` ring on the `24×24px` clear trigger.
  - `Switch`: associated `<label htmlFor>` so clicking the label toggles the
    switch, and hid decorative `ON`/`OFF` track text from assistive tech.
- **Reduced motion (`prefers-reduced-motion: reduce`)**:
  - `FlashProvider` collapses rapid multi-blinks into a single calm `320ms+`
    highlight when `prefers-reduced-motion: reduce` is enabled.
  - `Toast`, `Switch`, `SegmentedControl`, `Button`, and `Horizon` disable
    transitions/animations under reduced motion.
- **Automated gates**: `@storybook/addon-a11y` in Storybook and `vitest-axe`
  assertions in the Vitest suite.

---

## 8. Upgrade Checklist

- [ ] Add `Michroma`, `Instrument Sans`, and `Fragment Mono` to your HTML font `<link>` (and preset fonts if used)
- [ ] Replace `<FramePanel>` / `<FrameConnector>` imports with unified `<Panel>` / `<PanelActionGroup>`
- [ ] Remove `round="lg" | "xs" | "no"` from `<Panel>` / `<Menu>` and use `surface="default" | "subtle" | "elevated"`
- [ ] Replace `RTop` / `RBottom` / `LTop` / `LBottom` with `R` / `L` / `Default`
- [ ] Move `<Dialog>` action buttons into `footerActions` where appropriate
- [ ] Pass `mode="classic"` on `<Horizon>` if you specifically want flat v0.3 stripes
- [ ] Audit horizontal button rows so rounded caps sit only on outer ends (`< - - >` or `- - >`)
- [ ] Verify Light and Dark modes (or pass `stylePreset="classic"` for a phased rollout)
