# Expense Tracker — Crew Budget in Nebula 2.0

A real-world expense and budget ledger built on Nebula 2.0's App Shell template
(`Panel surface="elevated"` + `Horizon` backdrop + `Grid`/`GridItem` + `RadioGroup`
+ `Slider` + `Switch` + `Flash`/`Toast` feedback).

Copy `ExpenseTrackerExample.tsx` into an app, change the imports from
`../../index` to `'nebula-ds-react-library'`, and adjust the content.

## What it demonstrates

| Pattern | Where |
| --- | --- |
| Viewport App Shell (`Panel surface="elevated"`) with live remaining badge | `CrewBudget` |
| Single `filled` primary action (`Record entry`) with `rounded="R"` | `Log Transaction` panel |
| Three-tier Panel Hierarchy (`elevated` → `default` → `subtle` summary & rows) | `CrewBudget` |
| Tactile `RadioGroup`, `Select` (`variant="standard"`), `Slider`, `Switch`, `SegmentedControl` | `CrewBudget` |
| Paired `flash('error' \| 'success')` + `toast.error/success/warning` feedback | `recordEntry` |

## Run it

```bash
pnpm dev            # open the dev app, open side menu → "Crew Budget"
```
