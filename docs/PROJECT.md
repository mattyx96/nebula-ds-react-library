# Nebula Design System — React Library

Architecture & repository reference for `nebula-ds-react-library` (**Nebula 2.0**).

- **Repo**: https://github.com/mattyx96/nebula-ds-react-library
- **Storybook**: https://nebula-ds-react-library.irongalaxy.space
- **Tokens repo**: https://github.com/mattyx96/nebula-ds-tokens
- **Author**: mattyx96 (Matteo Omicini)

> **Authoritative contracts live in dedicated files:**
> - [`DESIGN_LANGUAGE.md`](DESIGN_LANGUAGE.md) — canonical visual authority (variant roles, corner/stacking grammar, rules)
> - [`MIGRATION.md`](MIGRATION.md) — Nebula v0.3 → 2.0 breaking-change guide
> - [`PALETTE.md`](PALETTE.md) — color roles and contrast rules
> - [`README.md`](../README.md) — consumer setup and quick usage
> - [`AGENTS.md`](../AGENTS.md) — maintainer rules
> - [`skills/nebula-ds`](../skills/nebula-ds) & `public/llms.txt` — AI agent skill & machine index

---

## 1. Overview

`nebula-ds-react-library` is the **React 19 implementation** of the Nebula Design System — a retro-futuristic component library inspired by 1970s space-age industrial design (Braun SK 4 / Apollo), Bauhaus geometry, and Star Trek's **LCARS** interface.

- **Default style preset**: **Apollo Ceramic** (`Michroma` sci-fi display + `Instrument Sans` UI/body + `Fragment Mono` telemetry), alongside built-in `'bauhaus-74'`, `'gemini-orbital'`, and `'classic'` presets selectable on `<ThemeProvider stylePreset={...}>`.
- **20 public exports** across actions, typography, forms & tactile hardware, overlays, feedback, unified flat/sculpted `Panel` hulls, decorative `Horizon` bands, theming, and `useBreakpoint`, plus `config` re-exported from `nebula-ds-tokens`.

---

## 2. Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 19 (`^19.0.0`, peer dep) |
| Language | TypeScript 6.0 (strict) |
| Bundler | Vite 8 (library mode) + `vite-plugin-dts` |
| Styling | Plain CSS + CSS custom properties (`--nb-*`) + `presets.css`. No Tailwind. |
| Variants | `class-variance-authority` (CVA) → plain `nb-*` class maps |
| State machines | `@zag-js/*` pinned at `1.43.0` (`checkbox`, `dialog`, `drawer`, `menu`, `radio-group`, `react`, `select`, `toast`) |
| Class merge | `clsx` via `clsxMerge` |
| Icons (peer) | `@heroicons/react` `^2.1.3` |
| Testing | Vitest 4.1 + `@testing-library/react` 16 + `jest-dom` 7, jsdom 30 |
| Docs | Storybook 10 + MDX + autodocs |
| Lint / Format | ESLint 9 (flat config, `--max-warnings 0`) + Prettier |
| Package manager | `pnpm@11.7.0` (`engines.node >= 24.0.0`) |
| Hooks | Husky 9 + lint-staged |
| Deploy | Vercel (`storybook-static/`) |

---

## 3. Repo Structure

```
.
├── .github/workflows/      # Publish patch/minor/major -> release.yml
├── .husky/                 # pre-commit -> pnpm lint
├── .scripts/
│   ├── generate-themes.mjs # upstream tokens -> primitives.css + themes/*.css
│   ├── generate-llms.mjs   # emits public/llms.txt (verifies all paths exist)
│   └── release.sh          # version bump + build + commit + tag
├── .storybook/             # Storybook 10 config, theme, preview decorator
├── docs/                   # DESIGN_LANGUAGE.md, MIGRATION.md, PALETTE.md, PROJECT.md
├── examples/               # Copyable full-page compositions (e.g. app-shell)
├── public/                 # favicons, logo, llms.txt
├── skills/                 # Installable consumer skill (`skills/nebula-ds/**`)
├── src/
│   ├── App.tsx             # dev-app page switcher (`pnpm dev`)
│   ├── main.tsx            # dev-app entry (ThemeProvider > FlashProvider > ToastProvider)
│   ├── common/utils/       # clsxMerge(), restoreNativeFocus()
│   ├── components/         # <Name>.tsx + <Name>.css + __docs__/ + __test__/
│   ├── hook/               # useBreakpoint, useElementDimensions, useEventListener
│   ├── pages/              # dev-app pages + Component Lab (`src/pages/lab/`)
│   ├── recipes/            # composed Storybook recipes (Login, SignUp, Settings, FilterToolbar, ConfirmDeleteDialog, ScoopedWorkspace)
│   ├── stories/            # MDX docs (Introduction, Tokens, MigrationGuide, Getting started, Recipes)
│   ├── styles/             # base.css, index.css, presets.css, demo.css, tokens/, themes/
│   └── variants/           # CVA variant maps (plain `nb-*` class names)
├── index.ts                # library entry / public exports
├── vite.config.ts          # lib build + vitest config
├── tsconfig.json
└── eslint.config.js
```

---

## 4. Public API (`index.ts`)

| Group | Exports |
| --- | --- |
| **Actions** | `Button`, `IconButton` (both support optional `menu` prop for auto dropdown/sheet), `Icon` |
| **Typography** | `Text` (`display1-2`, `header1-6`, `body1-5`, `button`, `caption`) |
| **Forms & hardware** | `Input` (optional `action` + `clearable`/`onClear`), `Select` (`string[]` value), `Checkbox`, `RadioGroup`, `Switch`, `SegmentedControl`, `Slider` |
| **Overlays** | `Menu`, `Sheet`, `Dialog` (sculpted `Panel` hull + frosted backdrop + `footerActions`) |
| **Feedback** | `ToastProvider`, `Toaster`, `useToast`, `createToastStore` (Minimal LCARS Elbow), `FlashProvider`, `useFlash` |
| **Layout & hulls** | `Panel`, `PanelActionGroup` (unified flat hierarchy card + auto-engaged sculpted SVG hull; deprecated alias `Paper`), `Horizon` (`orbital` \| `solar` \| `telemetry` \| `classic`) |
| **Theme & hooks** | `ThemeProvider` (`theme`, `stylePreset`, `target="subtree" \| "document"`), `useTheme`, `themes`, `stylePresets`, `useBreakpoint` |
| **Tokens** | `config` namespace from `nebula-ds-tokens` |

---

## 5. Tokens, Themes & Presets

- `src/styles/tokens/primitives.css`, `src/styles/themes/light.css`, `src/styles/themes/dark.css`, and `src/styles/tokens/manifest.json` are generated by `pnpm generate-themes` from `nebula-ds-tokens` — never edit them directly.
- `src/styles/presets.css` layers the Nebula 2.0 default (**Apollo Ceramic**) plus `'bauhaus-74'`, `'gemini-orbital'`, and `'classic'` presets on top of the generated token files via `data-nb-style`.
- `ThemeProvider` sets `data-nb-theme` and `data-nb-style` on a wrapper `<div>` (`target="subtree"`) or `<html>` (`target="document"`). `FlashProvider` (`target="auto"` default) automatically mirrors `data-nb-flash` onto `<html>` when nested inside `<ThemeProvider target="document">`.

---

## 6. Verification & Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Vite dev server (port 3000) |
| `pnpm lint` | ESLint (`--max-warnings 0`) |
| `CI=1 pnpm test` | Vitest suite (`jsdom`) |
| `pnpm build` | `tsc` declarations + Vite ES/CJS/UMD library & CSS bundle |
| `pnpm build-storybook` | Builds library then static Storybook into `storybook-static/` |
| `pnpm generate-llms` | Regenerates `public/llms.txt` and verifies all referenced paths |
| `pnpm generate-themes` | Regenerates token & theme CSS from `nebula-ds-tokens` |
