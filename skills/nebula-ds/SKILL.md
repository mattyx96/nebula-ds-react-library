---
name: nebula-ds
description: >-
  Builds, integrates and reviews React application UI using the
  nebula-ds-react-library package (the LCARS-inspired Nebula Design System).
  Use when setting up the library, or when changing screens, component
  composition, styling, themes or feedback in an app that uses it. Not a
  guide to maintaining the library itself.
metadata:
  source-revision: "2.0.0 (feat/nebula-2.0-restyling)"
---

# Consuming Nebula Design System

Nebula 2.0 is a retro-futuristic React 19 component library: **Apollo Ceramic**
default aesthetic (`Michroma` + `Instrument Sans` + `Fragment Mono`), four switchable style presets
(`apollo-ceramic`, `bauhaus-74`, `gemini-orbital`, `classic`), one signature
orange accent, pages housed in unified sculpted `Panel` hulls, everything
token-driven. Build application UI with its public components; this skill keeps
the system intact while you compose them.

## How to work with Nebula

1. Check the installed version before using anything: a component on
   repository `main` is not proof it has been released. Installed exports
   and declarations determine availability — verify behaviour against the
   matching-version source, not another library's similarly named API.
   Report a mismatch rather than inventing a prop or alias.
2. Load **only** the reference your task needs (table below). Do not read
   the whole set for every task.
3. Reuse the app's established compositions and change only the requested
   UI. Run the app's type/build checks and inspect the rendered states you
   touched (widths, themes, input modes). Report checks you did not perform.

## Consumer rules

- **No literal colors, fonts, sizes, spacings or radii in app code.** Use the
  semantic CSS variables (`var(--nb-*)`) or the `Text` component's variants.
  Semantic tokens before raw primitives.
- **One `filled` button per view or panel.** Secondary actions are
  `standard` (the group default), tertiary emphasis is `outlined`, inline
  actions are `text`. Pass `variant="standard"` on `Select` inside forms and
  toolbars so dropdown triggers do not compete with the primary submit button.
- **Horizontal button stacking is pill or half-pill only.** Adjacent buttons in
  a row must form a full pill (`< - - >`: `L`, `Default`…, `R`) or a half-pill
  (`- - >` / `< - -`) using `rounded="Default" | "R" | "L"`. Never place an
  inward-pointing cap (`> - -`, `- > -`, `> > >`). `PanelActionGroup` enforces
  this automatically.
- **Prefer existing components to lookalikes.** The app owns page layout and
  content; components own their anatomy. Customize through public props
  (`variant`, `size`, `rounded`, `surface`, `outline`, `menu`, `className`),
  never by targeting `nb-*` classes in app CSS.
- **Structure uses the Panel Hierarchy Ladder (`surface` drives the whole tier)**:
  page/workspace/console → `<Panel surface="elevated" ...>` + `PanelActionGroup`
  (`FramePanel` and `FrameConnector` were removed in 2.0). Never manually wire
  `outline`, `size`, `dockGap`, or title scales unless overriding:
  - **Outer shell**: `<Panel surface="elevated">` → `--nb-paper-background-primary`, `outline="500"`, `size="L"` (`dockGap=12`, `100%` radius), `header4` title, `M` action buttons.
  - **Inner module (default — no prop needed)**: `<Panel>` → `--nb-background-primary`, `outline="200"`, `size="M"` (`dockGap=8`, `72%` radius), `header5` title, `S` action buttons.
  - **Recessed well / callout**: `<Panel surface="subtle">` (or omit `surface` inside a `default` panel to auto-step down) → `--nb-background-secondary-default`, `outline="200"`, `size="S"` (`dockGap=6`, `55%` radius), `header6` title, `S` action buttons.
  - **Geometry is orthogonal**: `scooped` is `true` by default; pass `flat` (or `scooped={false}`) for a flat CSS rectangle without changing background, outline, size, or title scale. Reserve `accentBorder` sparingly for modals or one hero/alert panel.
  - **Form Panels, Clickable Cards & Backdrop Horizon**:
    - Form inside a panel → `<Panel as="form" onSubmit={...} footerActions={<PanelActionGroup items={[{ id: 'submit', type: 'submit', variant: 'filled', label: 'Save' }]} />}>`. Put submit buttons in `footerActions`, never inside the form body.
    - Selectable/clickable card → `<Panel flat interactive onClick={...}>` so the entire card is clickable, not just a text `Button` inside it.
    - App shell background → `<Horizon mode="orbital" backdrop />` (never hand-roll fixed wrapper divs).
- **One `PanelActionGroup` per bay & bottom sheets only on mobile**:
  - Always use `PanelActionGroup` (with `overflowItems` for always-tucked actions) in `headerActions` and `footerActions` — never hand-roll a `<Menu iconOnly>` inside a bay (that creates duplicate `⋯` buttons on mobile).
  - Keep `footerActions` at the default `compactMax={1}` so mobile (`xs`) shows 1 primary action + `⋯` bottom-sheet overflow.
  - **In mobile (`xs`/`sm`), never use floating dropdown `Menu`s** — always rely on bottom `Sheet` actions (`Menu` with default `mode="auto"` or `PanelActionGroup`).
- **Provider order is fixed**: `ThemeProvider > FlashProvider > ToastProvider
  > content`. Whole-page apps must pass `target="document"` on `ThemeProvider`.
  `useFlash` throws outside its provider on purpose.
- **Feedback travels in pairs**: `flash('error'|'success')` for the blink,
  `toast.error/success({ title, description })` for the LCARS Elbow message.
- **Icons** come from `@heroicons/react` (peer dep) through `leftIcon`/
  `rightIcon`, `icon`, or the `Icon` wrapper; an `IconButton` always needs
  `aria-label`.
- Preserve accessible names, keyboard operation and visible focus when
  composing or overriding.

## Load by task

Paths are relative to this skill folder.

| Task | Read |
| --- | --- |
| Create or restyle UI; judge visual consistency | [Design language](references/design-language.md) |
| Assemble screens, workspaces, forms, feedback | [Composition](references/composition.md) |
| Install/integrate CSS; themes, style presets, tokens | [Theming](references/theming.md) |
| Labels, focus, overlays, icon buttons, a11y | [Accessibility](references/accessibility.md) |
| Choose/configure a component or check its API | [Component index](references/components/index.md) |
| Buttons, button menus, icons, typography | [Actions & display](references/components/actions.md) |
| Inputs, selects, switches, segmented rail, slider | [Forms](references/components/forms.md) |
| Menu/Sheet/Dialog (`footerActions`) + toast/flash | [Overlays & feedback](references/components/overlays.md) |
| `Panel` (flat & sculpted), `PanelActionGroup`, `Horizon` | [Frame & layout](references/components/frame-layout.md) |

Upstream authority when in doubt: the repo's
[`docs/DESIGN_LANGUAGE.md`](../../docs/DESIGN_LANGUAGE.md) owns visual
policy; installed public declarations own the API. This skill is a consumer
translation of both — when they conflict, the source wins and the skill
needs an update.
