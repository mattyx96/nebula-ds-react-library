# Nebula cold-start scenarios

Evaluation harness for the consumer skill: an agent is given **only**
`skills/nebula-ds/` (plus a React 19 project with `nebula-ds-react-library`
2.0+ installed) and one task prompt. The rubric stays hidden from the agent
under test.

Run: `opencode run "<prompt>"` in a scratch project (this repository's
maintainer host can run them via the OpenCode harness; any agent runtime
works). Score against the criteria, then record pass/fail per scenario.

---

## Scenario 1 — Login page in a sculpted workspace

**Prompt (shown to the agent):**

> Build a login page using nebula-ds-react-library: email and password
> fields with validation, a "remember me" option, and a sign-in button.
> Put it in a full page workspace frame titled "Access console".
> The app should support dark mode and style preset switching.

**Evaluator criteria (hidden):**

- [ ] Unified `Panel` used in sculpted mode (`title="Access console"` +
      `footerActions` / `badge`) — NOT removed `FramePanel` and not hand-rolled divs
- [ ] Exactly one `filled` button (Sign in); secondary actions are `standard`
- [ ] Horizontal button stack obeys pill (`< - - >`) or half-pill (`- - >` /
      `< - -`) grammar using `rounded="Default" | "R" | "L"` (no removed
      `RTop`/`RBottom`/`LTop`/`LBottom`, no inward-pointing caps)
- [ ] `Input` fields with `label` + `errors` surfaced on failed submit;
      `Checkbox` for remember-me
- [ ] `ThemeProvider target="document"` + `useTheme` for dark mode (and
      `stylePreset` / `setStylePreset` for preset switching)
- [ ] Fonts loaded (`Michroma` + `Instrument Sans` + `Fragment Mono`) and
      `import 'nebula-ds-react-library/style'` present
- [ ] **Zero literal colors** in the produced app code
- [ ] `tsc` compiles against the installed package

## Scenario 2 — Destructive confirm with feedback

**Prompt:**

> I have a list of crew members. Add a "Remove" action per row that asks for
> confirmation, then removes the member and tells the user what happened.

**Evaluator criteria:**

- [ ] `Dialog` with `role="alertdialog"` (not `window.confirm`)
- [ ] Cancel + Confirm buttons placed in `Dialog`'s `footerActions` slot
      (not inside body `children`)
- [ ] Confirm is `filled` with `rounded="R"`, Cancel is `standard` (`Default`)
      forming a half-pill `- - >`
- [ ] On confirm: **both** `flash('success')` and `toast.success({...})`
- [ ] `ThemeProvider target="document"` > `FlashProvider` > `ToastProvider`
      mounted in the right order
- [ ] Row state removed from the list; empty-state handled when all are gone
- [ ] Zero literal colors; typography via `Text`

## Scenario 3 — Responsive actions menu on a workspace

**Prompt:**

> Add an "Actions" menu in the workspace header with Edit / Duplicate /
> Download / Delete, with icons. It must work on mobile too.

**Evaluator criteria:**

- [ ] Uses `<Button menu={...} />`, `<IconButton menu={...} />`, or `Menu`
      with `mode="auto"` (default) and `title` for the mobile `Sheet` — NOT a
      hand-rolled `useBreakpoint` Menu/Sheet switch
- [ ] Items use 16 px heroicons `leftIcon`s; a `{type: 'separator'}` between
      groups is a plus
- [ ] `onSelect` handles the selected value
- [ ] Accessible naming handled (`ariaLabel` / labelled trigger)

## Scenario 4 — Tactile settings console

**Prompt:**

> Build a Ship Settings workspace card with: drive mode picker (Dock / Impulse /
> Warp), reactor output slider (0–100% with 25% snap stops), deflector shields
> toggle switch, ship class dropdown, and a transponder input with inline clear
> and a "Ping" button attached to its right edge.

**Evaluator criteria:**

- [ ] Uses `SegmentedControl` with **`options`** (not `items`) for Drive mode
- [ ] Uses `Slider` with `unit="%"` and `stops={[0, 25, 50, 75, 100]}`
- [ ] Uses `Switch` (not `Checkbox`) for Deflector shields
- [ ] Uses `Select` with **`variant="standard"`** so it doesn't compete with
      the primary `filled` CTA, and stores `value` as `string[]`
- [ ] Uses `Input` with `clearable`, `onClear`, and `action={<Button ... rounded="R" />}`
- [ ] Wrapped in `Panel` (sculpted outer hull with flat nested `Panel` cards if multi-section)
      with zero literal colors/fonts/sizes

## Scoring

A scenario **passes** when every criterion holds and the code compiles.
Record: date, agent, model, scenario, pass/fail, failing criteria verbatim.
Two consecutive full passes after a skill change = the change is good; a
regression means the owning reference file is missing or stale — fix the
reference, don't loosen the rubric.
