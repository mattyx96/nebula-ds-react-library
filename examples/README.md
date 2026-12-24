# Examples

Copyable compositions. Each folder is a self-contained file plus a README
with the patterns it demonstrates. In a consuming app, import everything
from `'nebula-ds-react-library'` (these files import the repo barrel
`../../index` instead, since they live inside the library repo).

- [App shell](app-shell/) — **the unified `Panel` recipe**: a complete page in
  the sculpted Nebula 2.0 hull (header actions, flank stack, footer with
  half-pill `- - >` stacking, flat nested `Panel` cards, tactile `Switch` &
  `SegmentedControl`, theme toggle, and flash + LCARS Elbow toast feedback). Run
  `pnpm dev` → page "App Shell", or Storybook → Components → Panel →
  *AppShellComposition*.
- [Todo app (Mission Tasks)](todo-app/) — **interactive task manager** on the
  App Shell base: 12-column `Grid`/`GridItem` layout, `Input` with paired
  `filled` `action` button, `Checkbox` list, `SegmentedControl` & `Select`
  filters, `Slider` & `Switch` focus controls, modal `Dialog` editor, and
  `Flash` + `Toast` validation. Run `pnpm dev` → side menu → "Mission Tasks (Todo)".
- [Expense tracker (Crew Budget)](expense-tracker/) — **budget & transaction ledger**
  on the App Shell base: `RadioGroup`, numeric `Input`, `Select`, `Slider`
  monthly cap, `Switch` threshold alert, three-tier `Panel` hierarchy summary
  wells, and `Flash` + `Toast` feedback. Run `pnpm dev` → side menu → "Crew Budget".
- [Notes workspace (Subspace Notes)](notes-app/) — **split-pane logbook** on
  the App Shell base: 4/8 `Grid` directory + editor, `Menu` workspace actions,
  `alertdialog` `Dialog` delete confirmation, and `- - >` `footerActions`. Run
  `pnpm dev` → side menu → "Subspace Notes".
- [Ops dashboard (Document scrolling)](ops-dashboard/) — **normal page-scrolling
  workspace**: sticky top navbar with divider + mobile burger `Sheet`, scooped
  `Panel`s for titled/action-bearing modules, primary-color discipline, opt-in
  sound toggle, and icon tooltips. Run `pnpm dev` → side menu → "Ops Dashboard (Scroll)".
- [Mission brief (Document scrolling)](mission-brief/) — **long-form content
  page**: sticky top navbar with divider + mobile burger `Sheet`, orbital
  `Horizon` backdrop, clean-room sci-fi / NASA-punk copy, and scooped `Panel`
  sections. Run `pnpm dev` → side menu → "Mission Brief (Scroll)".

Form-level compositions (login, sign-up, settings, confirm-delete, filter
toolbar) live in [`src/recipes/__docs__/`](../src/recipes/__docs__/) and are
rendered under the Storybook **Recipes** section.

Adding an example: create `examples/<name>/<Name>Example.tsx` + `README.md`,
register a page in `src/App.tsx`, optionally a story, then run
`pnpm generate-llms` to index it.
