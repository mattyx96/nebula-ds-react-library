# Design language (consumer view)

The full authority is the repo's [`docs/DESIGN_LANGUAGE.md`](../../../docs/DESIGN_LANGUAGE.md)
— this page carries the decisions you make while building screens.

## Variant roles (names are fixed)

| Variant | Look | Use | Rule |
| --- | --- | --- | --- |
| `filled` | Orange fill, dark text | The primary action | **One per view/panel** |
| `standard` | Quiet ring | Secondary actions, groups, form `Select`s | Default for groups |
| `outlined` | Orange ring | Tertiary emphasis | Standalone openers |
| `text` | No ring | Inline/quiet | Never beside a `filled` sibling |

## The LCARS corner & horizontal stacking

Three streamlined shapes — `Default`, `R`, and `L` (`RTop`/`RBottom`/`LTop`/`LBottom` were removed in 2.0):

```
Default  ┌────┐   R      ┌────╮   L      ╭────┐
         └────┘          └────╯          ╰────┘
```

- **Horizontal button stacking**: adjacent buttons in a row form either a full
  pill (`< - - - >`: `L`, `Default`…, `R`) or a half-pill (`- - - >` or
  mirrored `< - - -`). Inner buttons stay `Default` — never point a rounded cap
  inward into a sibling (`> - -`, `- > -`, or `> > >` are non-compliant).
- **Footer rows**: place secondary actions flat (`Default`) on the left and the
  primary `filled` action on the far right with `rounded="R"` (`- - >`, or
  `< - >`). `PanelActionGroup` enforces this grammar automatically (including
  when compact widths collapse extra items into its three-dots overflow menu).
- **Vertical flank buttons** inside a sculpted `Panel`: use `rounded="L"` on
  the left flank and `rounded="R"` on the right flank so the rounded cap points
  outward away from the hull.

## Typography

`<Text component={tag} variant={role}>`. Roles, not ad-hoc styles:

- **Michroma** (sci-fi display): `display1`, `display2`, `header1`–`header3`
- **Instrument Sans** (clean readable UI & prose): `header4`–`header6`, `body1`–`body5`, `button`
- **Fragment Mono** (telemetry & codes): `caption`, badges, switch/slider readouts (`classic` preset preserves `Orbitron` + `Roboto Mono`)

`component` (the HTML tag) and `variant` (the look) are independent —
a semantic `h2` may carry `header4` or `body1` if the design says so. Display
and header sizes use fluid `clamp()` scaling automatically.

## Scale discipline

- Spacing: `var(--nb-0)` … `var(--nb-10)` = 0,4,6,8,12,16,24,32,40,48,64 px.
- Radius: `var(--nb-border-radius-10…500)` (3…100 px) and `--nb-scoop-base-r`
  for sculpted `Panel` hulls.
- Rings/borders: `var(--nb-border-0…5)` (0…8 px). Rings grow 2→3 px on
  hover — that growth is the system; don't add your own hover styles.

## What "on-system" means in review

- zero literal colors / fonts / sizes in the diff;
- one `filled` primary per view/panel (`Select` in forms uses `variant="standard"`);
- horizontal button stacks form `< - - >` or `- - >` / `< - -`, never inward caps;
- outer pages/consoles use sculpted `Panel` + `PanelActionGroup`, nested cards
  stay flat `Panel` (`surface="default"`, `outline="200"`) — never nest
  sculpted hulls and never hand-roll LCARS shapes;
- multi-column layouts use `Grid` + `GridItem` (token-locked `gap={0..10}`,
  `minColumn="S" | "M" | "L"`, container-query breakpoints) instead of ad-hoc
  `display: grid` CSS;
- dialogs put action buttons in `footerActions` (not inside body `children`);
- feedback = `flash()` + `toast.*()` together.
