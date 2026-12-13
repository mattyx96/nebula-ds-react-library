# Theming and integration

## Setup (required, in order)

1. Peer deps: `react@19`, `react-dom@19`, `@heroicons/react`,
   `class-variance-authority`, `clsx`.
2. Fonts in `<head>` — **Michroma** (sci-fi display), **Instrument Sans**
   (clean UI & body), and **Fragment Mono** (telemetry) for Apollo Ceramic
   default; add `Space Grotesk`, `Space Mono`, `Exo 2`, `Orbitron`, or
   `Roboto Mono` if switching to optional presets:

   ```html
   <link href="https://fonts.googleapis.com/css2?family=Fragment+Mono:ital@0;1&family=Instrument+Sans:wght@400;500;600;700&family=Michroma&display=swap" rel="stylesheet">
   ```

3. Styles once, in the entry file: `import 'nebula-ds-react-library/style';`
   (includes all base tokens, light/dark themes, and the 4 built-in style
   presets — Apollo Ceramic is active out of the box).
4. Providers if you theme/flash/toast: see
   [Composition](composition.md#provider-order-fixed).

## Whole-page apps: target="document"

The default `ThemeProvider` (`target="subtree"`) scopes `data-nb-theme` and
`data-nb-style` to its **wrapper `<div>`** only — while the stylesheet's light
Apollo Ceramic tokens are the `:root` default. Everything outside the wrapper
(the `body` background, anything portalled to `document.body`: toasts, menus,
dialogs) would resolve light Apollo Ceramic while the app inside is dark or
another preset.

For whole-page apps, pass `target="document"` on one root provider:

```jsx
<ThemeProvider theme="dark" stylePreset="apollo-ceramic" target="document">
  <App/>
</ThemeProvider>
```

Both `data-nb-theme` and `data-nb-style` land on `<html>` **before paint**, so
the entire document — portalled dialogs, menus, sheets, and toasts included —
resolves one cohesive theme and style preset. Subtree providers may still nest
inside it (e.g. a light or Bauhaus island inside a dark Apollo app); a nested
`target="document"` provider is not supported.

## Style presets & light/dark switching

Nebula 2.0 ships **four built-in style presets** controlled through
`ThemeProvider` (`stylePreset` prop) and `useTheme()`:

| Preset (`StylePreset`) | Feel | Corner & hull geometry |
| --- | --- | --- |
| `'apollo-ceramic'` *(default)* | Warm ceramic ivory / obsidian slate, terracotta orange, `Michroma` + `Instrument Sans` + `Fragment Mono` | Balanced architectural curves (`--nb-scoop-base-r: 14px`) |
| `'bauhaus-74'` | Swiss/Braun high-contrast technical grid, vermilion + cobalt cues | Crisp tight corners (`--nb-scoop-base-r: 6px`) |
| `'gemini-orbital'` | Deep-space graphite & luminous telemetry cyan/amber | Generous capsule curves (`--nb-scoop-base-r: 18px`) |
| `'classic'` | Original Nebula v0.3 warm-sand & LCARS orange (`Roboto Mono`) | Original sharp/soft hybrid (`--nb-scoop-base-r: 12px`) |

```jsx
import {Button, stylePresets, useTheme} from 'nebula-ds-react-library';

const ThemeControls = () => {
  const {theme, setTheme, stylePreset, setStylePreset} = useTheme();
  return (
    <>
      <Button
        variant="outlined"
        onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      >
        {theme === 'light' ? 'Dark' : 'Light'}
      </Button>
      <Button
        variant="standard"
        menu={{
          items: stylePresets.map((preset) => ({value: preset, text: preset})),
          onSelect: (val) => setStylePreset(val as typeof stylePreset),
        }}
      >
        Style: {stylePreset}
      </Button>
    </>
  );
};
```

**CSS-variable gotcha**: in default `target="subtree"` mode, read theme-scoped
vars via `getComputedStyle` from the themed wrapper element, not
`document.documentElement`. In `target="document"` mode, `document.documentElement`
carries both attributes.

## Reading token values in JS

```js
import {config} from 'nebula-ds-react-library';
const {lightJsTokens, darkJsTokens} = config;
```

Use these for canvas drawing or non-DOM values; in CSS/JSX always prefer
`var(--nb-*)` custom properties so style presets and dark mode swap cleanly.

## What not to do

- Don't hardcode hex values — dark mode and style presets swap semantic tokens;
  a literal color silently breaks contrast.
- Don't build a second theme system; if a token is missing, add it upstream in
  `nebula-ds-tokens` or `src/styles/presets.css`, not in app CSS.
- Don't override `nb-*` classes from app stylesheets. `className` props may
  add layout (grid/flex/margins) but must not restyle component internals.
