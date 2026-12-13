# Component index

All exports come from `'nebula-ds-react-library'` (the package barrel).
Route to the family file that owns the component; cross-cutting rules live
in the top-level references, not here.

| Component | Family reference |
| --- | --- |
| `Button`, `IconButton`, `Icon`, `Text` | [Actions & display](actions.md) |
| `Input`, `Select`, `Checkbox`, `RadioGroup`, `Switch`, `SegmentedControl`, `Slider` | [Forms](forms.md) |
| `Menu` (auto dropdown→sheet), `Sheet`, `Dialog`, `ToastProvider`, `Toaster`, `useToast`, `createToastStore`, `FlashProvider`, `useFlash` | [Overlays & feedback](overlays.md) |
| `Panel` (unified flat card + sculpted SVG hull; alias `Paper`), `PanelActionGroup`, `Horizon` | [Frame & layout](frame-layout.md) |
| `ThemeProvider`, `useTheme`, `themes`, `stylePresets` | [Theming](../theming.md) |
| `useBreakpoint` | [Composition](../composition.md) |
| `config` (token objects: `lightJsTokens`, `darkJsTokens`, `tw`, `utilities`) | [Theming](../theming.md#reading-token-values-in-js) |

## Choosing between similar components

| Need | Use | Not |
| --- | --- | --- |
| A primary action | `Button variant="filled"` (one per view/panel) | two filled buttons |
| An icon action | `IconButton` + `aria-label` | `Button` with only an icon child |
| A button that opens an action menu | `<Button menu={...} />`, `<IconButton menu={...} />`, or `Menu` | hand-rolled `useBreakpoint` switch |
| Instant binary setting (on/off) | `Switch` | `Checkbox` (save for form agreements/multi-select) |
| Short mutually-exclusive mode picker (2–4 items) | `SegmentedControl` | `Select` |
| Numeric range / trim control | `Slider` (with optional `stops`) | raw `<input type="range">` |
| One choice from a few form options | `RadioGroup` | `Select` |
| One choice from many options | `Select` (`variant="standard"` in forms) | `RadioGroup` |
| Multiple choices | `Checkbox` / `Select multiple` | `RadioGroup` |
| A custom bottom drawer | `Sheet` | `Menu` |
| A destructive confirm | `Dialog role="alertdialog"` + `footerActions` | `window.confirm` |
| Submit feedback | `flash()` + `toast.*` together | toast alone |
| A page/workspace/console hull | Sculpted `Panel` (with bays) + `PanelActionGroup` | hand-drawn hull divs (or removed `FramePanel`) |
| A nested card / surface hierarchy group | Flat `Panel` (`surface="default"`, `outline="200"`, no bays) | nested sculpted hulls or styled div |

Version note: features land in released versions — check the installed
package before using something you saw on repository `main`.
