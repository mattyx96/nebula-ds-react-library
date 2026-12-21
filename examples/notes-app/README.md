# Subspace Notes — Split-Pane Workspace in Nebula 2.0

A split-pane notes and logbook application built on Nebula 2.0's App Shell
template (`Panel surface="elevated"` + `Horizon` backdrop + 12-column `Grid` +
`Menu` + `Dialog` confirmation + `Flash`/`Toast` feedback).

Copy `NotesAppExample.tsx` into an app, change the imports from `../../index`
to `'nebula-ds-react-library'`, and adjust the content.

## What it demonstrates

| Pattern | Where |
| --- | --- |
| Viewport App Shell (`Panel surface="elevated"`) with `- - >` `footerActions` | `SubspaceNotes` |
| Single `filled` primary action (`Save log`) in `footerActions` | `footerActions` |
| 4/8 asymmetric split-pane `Grid` (`Directory` + `Log Editor`) | `SubspaceNotes` |
| Active selection highlight via `Panel surface="default" outline="500"` vs `surface="subtle"` | `Directory` |
| `Menu` overflow actions (`Duplicate`, `Restore`) and `alertdialog` `Dialog` confirmation | `headerActions` & `Delete Log` |

## Run it

```bash
pnpm dev            # open the dev app, open side menu → "Subspace Notes"
```
