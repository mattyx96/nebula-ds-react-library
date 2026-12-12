# Accessibility (consumer view)

Nebula's interactive components ship their ARIA plumbing (Zag-powered overlays
and inputs, plus native semantics for tactile controls): roles, focus
management, keyboard operation, and portal behaviour. Your job is to keep it
intact while composing.

## Names

- `IconButton` takes `icon` only — **always pass `aria-label`**; an icon has
  no accessible name by itself.
- `Input`, `Select`, `Checkbox`, `RadioGroup`, `Switch`, and `Slider` take
  `label` (or `labelContent` on `Input`/`Select`) — never leave a control
  unnamed. Pass `label` on `SegmentedControl` so its `role="radiogroup"` has an
  accessible name.
- `Dialog` names itself from `title`; for destructive confirms pass
  `role="alertdialog"` and describe the consequence in `description`.
- Decorative `Horizon` bands: pass `aria-hidden="true"`.
- Heroicons in `Button`'s `leftIcon`/`rightIcon` or `ScoopActionGroup` items
  are decorative — pass `aria-hidden="true"` when text is shown; `ScoopActionGroup`
  automatically forwards `item.label` to `aria-label` when `iconOnly: true`.

## Focus

Focus rings use the theme contrast token (`--nb-clickable-outline-500`),
visible in both themes and all four style presets — never remove or restyle
them. Focus order follows DOM order, so in a `ScoopedPanel` tab order runs:
header (`tabTitle` / `headerActions`) → left flank → body → right flank →
footer (`footerActions`).

## Keyboard

- **Zag components** (`Menu`, `Sheet`, `Select`, `Dialog`, `Checkbox`,
  `RadioGroup`) implement standard ARIA patterns (arrows + Enter + Escape,
  focus trap + restoration on Dialog, Space/arrows on choices). Do not
  intercept these globally.
- **Tactile controls**: `Switch` renders a `<button role="switch" aria-checked>`,
  `SegmentedControl` renders `role="radiogroup"` with arrow-key navigation, and
  `Slider` wraps a native `<input type="range">` plus focusable snap-stop
  buttons.
- Overlays restore focus to their trigger on close — don't unmount triggers
  conditionally mid-interaction.

## Forms

- `Input.isRequired` renders the asterisk; pair it with real validation and
  surface failures through `errors` (Input) or `invalid` + an error line
  (Select/RadioGroup/Checkbox).
- Error tone is the error token (`var(--nb-input-color-error)`), never a
  literal red.
- On a failed submit, `flash('error')` + `toast.error(...)` announce the
  outcome, but the field itself must show what to fix — screen readers land on
  the field errors, not the toast.

## Contrast rules that actually bit

- Never light text on the orange fill — `filled` uses the dark contrast text
  token.
- In dark mode use the `-300` accent tokens for accent **outlines**;
  `-500` for fills.
- Placeholder text has its own token; don't reuse body text color for it.
