# Todo App — Mission Tasks in Nebula 2.0

A complete task management application built on Nebula 2.0's App Shell template
(`Panel surface="elevated"` + `Horizon` backdrop + `Grid`/`GridItem` + nested
flat `Panel` hierarchy + `Dialog` + `Flash` & `Toast` feedback).

Copy `TodoAppExample.tsx` into an app, change the imports from `../../index`
to `'nebula-ds-react-library'`, and adjust the content.

## What it demonstrates

| Pattern | Where |
| --- | --- |
| Viewport App Shell (`Panel surface="elevated"`) with `headerActions`, `leftSideActions`, `footerActions` | `TodoApp` |
| Asymmetric 12-column responsive layout (`Grid` + `GridItem`) | `TodoApp` |
| Single `filled` primary action (`Add`) paired inside `Input` `action` slot | `New Task` panel |
| Tactile `Checkbox`, `SegmentedControl`, `Select` (`variant="standard"`), `Slider`, `Switch` | `Task Queue` & `Focus Controls` |
| Modal `Dialog` with `accentBorder` and `- - >` `footerActions` | `Edit Task` dialog |
| Paired `flash('error' \| 'success')` + `toast.error/success` feedback | `addTask`, `saveEdit`, `clearCompleted` |

## Run it

```bash
pnpm dev            # open the dev app, open side menu → "Mission Tasks"
```
