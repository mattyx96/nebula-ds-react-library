# Theming and integration

## Setup (required, in order)

1. Peer deps: `react@19`, `react-dom@19`, `@heroicons/react`,
   `class-variance-authority`, `clsx`.
2. Fonts in `<head>` — Orbitron **and** Roboto Mono, or typography falls
   back and breaks the look:

   ```html
   <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400..900&display=swap" rel="stylesheet">
   <link href="https://fonts.googleapis.com/css2?family=Roboto+Mono:ital,wght@0,100..700;1,100..700&display=swap" rel="stylesheet">
   ```

3. Styles once, in the entry file: `import 'nebula-ds-react-library/style';`
4. Providers if you theme/flash/toast: see
   [Composition](composition.md#provider-order-fixed).

## Whole-page apps: target="document"

The default `ThemeProvider` themes its **wrapper `<div>`** only — but the
stylesheet's light tokens are the `:root` default. Everything outside the
wrapper (the `body` background, anything portalled to `document.body`:
toasts, menus, dialogs) then resolves **light** while the app inside is
dark: two themes on one page. This is the single most common whole-app
mistake.

For whole-page apps, put the attribute on the document instead — one
provider at the app root:

```jsx
<ThemeProvider theme="dark" target="document">
  <App/>
</ThemeProvider>
```

The attribute lands on `<html>` **before paint**; the stylesheet's dark
block is `:root[data-nb-theme="dark"]`, which outranks the light `:root`
default, so the entire document — portalled overlays included — resolves
one theme. `useTheme()` works exactly the same. Subtree providers may
still nest inside it (a light island in a dark app); a nested `document`
provider is not supported — they would fight over one attribute.

On **0.3.x** (before the `target` prop existed), the manual equivalent is
one line at startup — keep `ThemeProvider` around it for the context:

```js
document.documentElement.setAttribute('data-nb-theme', theme);
```

## Switching themes

Light is the no-provider default. `<ThemeProvider theme>` sets
`data-nb-theme` on a **wrapper `<div>`**, not on `<html>` — everything below
it switches:

```jsx
const {theme, setTheme} = useTheme();

<ThemeProvider theme="light">
  <Button variant="outlined"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
    Toggle
  </Button>
</ThemeProvider>
```

Nested providers theme only their subtree — side-by-side light/dark is a
supported layout.

**CSS-variable gotcha**: read theme-scoped vars via `getComputedStyle` from
the themed wrapper element, not `document.documentElement` — the attribute
isn't on the root.

## Reading token values in JS

```js
import {config} from 'nebula-ds-react-library';
const {lightJsTokens, darkJsTokens} = config;
// e.g. lightJsTokens.nbPrimary500 === '#E6873E'
```

Use these for canvas drawing or non-DOM values; in CSS/JSX prefer the
`var(--nb-*)` custom properties.

## What not to do

- Don't hardcode hex values — the dark theme swaps semantic tokens, a
  literal light color silently breaks contrast in dark mode.
- Don't build a second theme system; if a theme value is missing, the fix
  belongs upstream in `nebula-ds-tokens`, not in app CSS.
- Don't override `nb-*` classes from app stylesheets. `className` props may
  add layout (grid/flex/margins) but must not restyle component internals —
  request the variant instead.
