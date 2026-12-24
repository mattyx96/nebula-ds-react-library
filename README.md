# nebula-ds-react-library

React implementation of the **Nebula Design System** — a **clean-room sci-fi /
NASA-punk minimalist** component library inspired by modular aerospace hardware
utility, matte ceramic surfaces, and flight-deck telemetry. Apollo Ceramic /
Gemini Orbital typography (`Michroma` display + `Instrument Sans` UI/body +
`Fragment Mono` telemetry, plus `bauhaus-74` and `classic` presets), single-
point safety-orange contrast, unified flat + sculpted `Panel` hulls, Zag-backed
`Tooltip`, opt-in hardware sound effects (`<ThemeProvider sound />`), and
everything token-driven.

- **Storybook:** https://nebula-ds-react-library.irongalaxy.space
- **Design language (read this before styling anything):** [`docs/DESIGN_LANGUAGE.md`](docs/DESIGN_LANGUAGE.md)
- **Migration guide (v0.3 → v2.0 breaking changes):** [`docs/MIGRATION.md`](docs/MIGRATION.md)
- **Palette and color roles:** [`docs/PALETTE.md`](docs/PALETTE.md)
- **Copyable full-page examples:** [`examples/`](examples/)
- **Tokens repository:** https://github.com/mattyx96/nebula-ds-tokens

## Installation

Requires **React 19** and the peer dependencies `@heroicons/react`,
`class-variance-authority`, `clsx` (install them yourself — they are not
bundled).

```bash
pnpm add nebula-ds-react-library @heroicons/react class-variance-authority clsx
```

**1. Load the fonts** — `Michroma` (sci-fi display), `Instrument Sans` (clean UI & body), and `Fragment Mono` (telemetry) are used by the default Apollo Ceramic preset (add `Space Grotesk` / `Space Mono` / `Exo 2` / `Orbitron` / `Roboto Mono` if using other presets):

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fragment+Mono:ital@0;1&family=Instrument+Sans:wght@400;500;600;700&family=Michroma&display=swap" rel="stylesheet">
```

**2. Import the stylesheet** once, in your entry file:

```js
import 'nebula-ds-react-library/style';
```

**3. Wrap your app in the providers** (theme, whole-UI flash feedback, toasts —
in that order):

```jsx
import {
  ThemeProvider, FlashProvider, ToastProvider,
} from 'nebula-ds-react-library';

root.render(
  <ThemeProvider theme="light" target="document">
    <FlashProvider>
      <ToastProvider placement="bottom-end">
        <App />
      </ToastProvider>
    </FlashProvider>
  </ThemeProvider>
);
```

Only `ThemeProvider` is strictly required; add the others when you use
`useFlash()` / `useToast()`.

## Quick usage

```jsx
import {
  Button, IconButton, Text, Panel, PanelActionGroup,
  Input, Checkbox, Select, RadioGroup, Switch, SegmentedControl, Slider,
  Menu, Sheet, Dialog,
  useToast, useFlash, useTheme,
} from 'nebula-ds-react-library';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/solid';

<Text component="h1" variant="header2">Ship status</Text>

<Button variant="filled" rounded="R" onClick={save}>Save</Button>
<Button variant="standard" size="S" onClick={cancel}>Cancel</Button>
<IconButton variant="outlined" icon={<TrashIcon />} aria-label="Delete" />

<Input label="Email" type="email" value={v} onChange={e => setV(e.target.value)}
       errors={submitted && !valid ? ['Enter a valid email'] : undefined} />

{/* Flat nested card (pure CSS) */}
<Panel surface="default" outline="200" title="Crew">
  <Text component="p" variant="body2">Content…</Text>
</Panel>

{/* Sculpted SVG hull (auto-engaged by any bay prop) */}
<Panel
  title="Bridge Console"
  footerActions={
    <PanelActionGroup
      items={[
        { id: 'cancel', label: 'Cancel', variant: 'standard', onClick: cancel },
        { id: 'save', label: 'Save', variant: 'filled', rounded: 'R', onClick: save },
      ]}
    />
  }
>
  <Text component="p" variant="body2">Workspace content…</Text>
</Panel>
```

## Component map

| Group | Exports |
| --- | --- |
| **Actions** | `Button`, `IconButton` |
| **Forms & hardware** | `Input` (with optional LCARS stacked `action`), `Select`, `Checkbox`, `RadioGroup`, `Switch`, `SegmentedControl`, `Slider` |
| **Overlays** | `Dialog` (frosted backdrop + sculpted `Panel` hull), `Sheet`, `Menu` (responsive menu → sheet), `ToastProvider`, `Toaster`, `useToast`, `createToastStore` |
| **Feedback** | `FlashProvider`, `useFlash` (`flash('error' \| 'success')` blinks the whole UI) |
| **Layout & hulls** | `Panel`, `PanelActionGroup` (unified flat hierarchy card + sculpted SVG hull — replaces `FramePanel` & `FrameConnector`; deprecated alias `Paper`), `Horizon` (`orbital` / `solar` / `telemetry` / `classic`) |
| **Typography** | `Text` — display/headers (`display1-2`, `header1-6`, `button`, `caption`), monospace body (`body1-5`) |
| **Theme & utils** | `ThemeProvider` (`theme` + `stylePreset`), `useTheme`, `themes`, `stylePresets`, `Icon`, `useBreakpoint` |
| **Tokens** | `config` namespace from `nebula-ds-tokens` (`lightJsTokens`, `darkJsTokens`, `tw`, `utilities`) |

### The two contract rules agents break most often

1. **Variant semantics & button stacking are fixed** (see
   [DESIGN_LANGUAGE.md](docs/DESIGN_LANGUAGE.md#button--variant-semantics-names-are-fixed)):
   `filled` = the one primary action per view/panel (`Select` inside forms
   should pass `variant="standard"`); `standard` = secondary; `outlined` =
   tertiary; `text` = inline/quiet. Horizontal rows form pills (`< - - >`) or
   half-pills (`- - >`), never inward-pointing caps (`> - -`).
2. **Unified `Panel` handles both flat cards and sculpted shells** (see
   [examples/app-shell](examples/app-shell)):
   `FramePanel` and `FrameConnector` were removed in 2.0. Pass bay props
   (`headerActions`, `leftSideActions`, `rightSideActions`, `footerActions`)
   with `PanelActionGroup` on outer page/console shells to engage the sculpted
   SVG hull; keep nested `Panel` cards flat (`surface="default"`,
   `outline="200"`).

### Feedback wiring

```jsx
const toast = useToast();
const { flash } = useFlash();

function onSubmit(event) {
  event.preventDefault();
  if (!valid) {
    flash('error');
    toast.error({ title: 'Cannot sign in', description: 'Check the fields.' });
    return;
  }
  flash('success');
  toast.success({ title: 'Welcome aboard' });
}
```

Provider-free toasts: `const store = createToastStore({ placement: 'bottom-end' })`
at module scope, mount `<Toaster store={store} />` once, then
`useToast(store)` — usable even from outside React.

## Theming

Light is the default (no provider needed). `<ThemeProvider theme="dark">`
sets `data-nb-theme` on a wrapper `<div>`; every Nebula component below it
switches. Nested providers theme only their own subtree, so you can show
light and dark side by side.

**Whole-page apps:** use `target="document"` at the app root. The default
subtree mode leaves the page background and anything portalled to
`document.body` (toasts, menus, dialogs) on the light `:root` default —
which shows as two themes on one dark page. Document mode puts the
attribute on `<html>` instead, so portals and background follow.

```jsx
<ThemeProvider theme="dark" target="document">
  <App />
</ThemeProvider>
```

```jsx
function ThemeToggle() {
  const { theme, setTheme, stylePreset, setStylePreset } = useTheme();
  return (
    <Button
      variant="outlined"
      rounded="R"
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
    >
      {theme === 'light' ? 'Dark' : 'Light'} ({stylePreset})
    </Button>
  );
}
```

Semantic tokens (`--nb-background-*`, `--nb-button-*`, `--nb-paper-*`, …) swap
per theme; app code should use them, never literal colors. The generated
files `src/styles/tokens/primitives.css` and `src/styles/themes/*.css` are
the runtime source of truth (`pnpm generate-themes` regenerates them from
`nebula-ds-tokens`).

## For AI agents

- **Skill:** [`skills/nebula-ds`](skills/nebula-ds) — install it into your
  agent's skill directory; it routes you to the exact reference for your task
  (design language, composition, theming, per-component families). It ships
  inside the npm tarball too:
  `node_modules/nebula-ds-react-library/skills/nebula-ds/SKILL.md`.
- **llms.txt:** `https://nebula-ds-react-library.irongalaxy.space/llms.txt`
  indexes every component, example and contract as plain text.
- Storybook is the rendered evidence, not the documentation: the contracts
  are these markdown files.

## Releasing a new version

On GitHub run the matching **Publish** workflow (Actions → **Publish patch** /
**Publish minor** / **Publish major** → Run workflow). The workflow bumps the
version, builds, publishes to npm (with provenance via npm Trusted
Publishing / OIDC), commits + pushes + **tags** the version bump, and creates
the matching **GitHub Release** from the tag — no local steps needed. The
local `pnpm release` mirrors the same logic (bump → build → commit → push →
tag; publish and the GitHub Release only via the workflow).

### Roadmap

- [X] document tokens
- [X] document typography
- [X] improve typography (adding ad-hoc component)
- [X] theming infrastructure (light/dark CSS scaffolding)
- [X] remove Tailwind (plain CSS)
- [X] add theme provider
- [X] FramePanel responsive rework (CSS Grid + container queries)
- [X] update Storybook & libraries (Vite 6, Vitest 2, TS 5.9, ESLint 9, Husky 9)
- [X] update everything to latest majors (Storybook 10, React 19, Vite 8, Vitest 4, TS 6)
- [X] agent-usability layer (design language, examples, consumer skill —
      see [`rework/REWORK-006-agent-usability.md`](rework/REWORK-006-agent-usability.md))
- [X] accessibility pass (a11y addon, WCAG audit)
