# App shell — a complete page in Nebula 2.0 `ScoopedPanel`

Full page composition inside Nebula 2.0's unified `ScoopedPanel` hull with
`ScoopActionGroup`, tactile controls (`SegmentedControl`, `Switch`), and paired
`Flash` + orbital `Toast` feedback.

Copy `AppShellExample.tsx` into an app, change the imports from `../../index`
to `'nebula-ds-react-library'`, and adjust the content.

## What it demonstrates

| Pattern | Where |
| --- | --- |
| Provider order `ThemeProvider > FlashProvider > ToastProvider` | `AppShellExample` |
| `ScoopedPanel` bays: `tabTitle`, `badge`, `headerActions`, `leftSideActions`, `footerActions` | `AppShell` |
| Automatic responsive overflow (`⋯` / `⋮`) and compliant `- - >` stacking via `ScoopActionGroup` | `AppShell` |
| Exactly one `filled` primary action (`Save changes`) with `rounded="R"` at the far right | `footerActions` |
| Tactile hardware controls: `SegmentedControl` and `Switch` inside a `Panel` card | `AppShell` |
| Feedback pair on submit: `flash('error' \| 'success')` + `toast.error/success` | `AppShell.save` |

## Run it

```bash
pnpm dev            # open the dev app, page "App Shell"
pnpm storybook      # Components → ScoopedPanel → AppShellComposition
```
