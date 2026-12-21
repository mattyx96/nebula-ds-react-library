# Overlays & feedback

## Button & IconButton `menu` prop (preferred for standard button triggers)

Any `Button` or `IconButton` accepts an optional `menu` prop to turn it into a
responsive dropdown (`Menu`) on desktop and a bottom `Sheet` on mobile — while
preserving every button `variant`, `size`, `rounded` cap, `leftIcon`/`rightIcon`,
and `disabled` state:

```jsx
<Button
  variant="outlined"
  rounded="R"
  leftIcon={<EllipsisHorizontalIcon aria-hidden="true"/>}
  menu={{
    title: 'Actions',
    items: [
      {value: 'edit', text: 'Edit', leftIcon: <PencilIcon width={16} height={16}/>},
      {value: 'duplicate', text: 'Duplicate', leftIcon: <DocumentDuplicateIcon width={16} height={16}/>},
      {type: 'separator'},
      {value: 'delete', text: 'Delete', leftIcon: <TrashIcon width={16} height={16}/>},
    ],
    onSelect: (value) => handleAction(value),
  }}
>
  Actions
</Button>
```

## Menu (standalone auto dropdown → mobile sheet)

```jsx
<Menu
  text="Actions"
  title="Actions"
  variant="outlined"
  rounded="R"
  items={[
    {value: 'edit', text: 'Edit', leftIcon: <PencilIcon width={16} height={16}/>},
    {type: 'separator'},
    {value: 'delete', text: 'Delete', leftIcon: <TrashIcon width={16} height={16}/>},
  ]}
  onSelect={(value) => handleAction(value)}
/>
```

- **Mobile = bottom `Sheet` only (no floating dropdown menus)**: `mode="auto"`
  (default) opens a positioned dropdown on desktop (`≥ 768px`) and a bottom
  `Sheet` on mobile (`xs`/`sm`, `< 768px`). Do not build a `useBreakpoint`
  wrapper around `Menu` and `Sheet`, and **never** pass `mode="menu"` or use
  `MenuDropdown` directly for mobile UIs.
- Controlled `<Dialog open={...} onOpenChange={...} />` without `trigger`,
  `text`, `leftIcon`, or `rightIcon` automatically omits the trigger button.
- `title` becomes the sheet header on mobile. `ariaLabel` names an icon-only
  trigger (`iconOnly` renders an `IconButton` trigger). `disabled` disables the
  trigger.
- `items`: `{ value, text, leftIcon?, rightIcon?, disabled?, onSelect? }` or
  `{ type: 'separator' }`. Per-item `onSelect` runs alongside the menu-level
  `onSelect(value)`.
- Trigger styling: `variant`, `size`, `rounded` (`Default | R | L`), `iconOnly`,
  `disabled`. (`Menu` has uniform clean corners — `round` was removed in 2.0.)

## Sheet (standalone bottom drawer)

Same `items` / `onSelect` / `title` API as `Menu`, always a bottom drawer.
Use when you want a sheet even on desktop, or custom drawer `children`.

## Dialog

```jsx
const [open, setOpen] = useState(false);

<Dialog
  text="Remove"
  size="S"
  variant="outlined"
  rounded="R"
  title="Remove James T. Kirk?"
  description="This action cannot be undone."
  role="alertdialog"
  open={open}
  onOpenChange={setOpen}
  footerActions={
    <div className="nb-panel__bay-row">
      <Button variant="standard" size="S" text="Cancel" onClick={() => setOpen(false)}/>
      <Button variant="filled" size="S" rounded="R" text="Remove" onClick={confirm}/>
    </div>
  }
/>
```

- `Dialog` renders inside a sculpted `Panel` hull over a frosted,
  center-luminous backdrop veil (`backdrop-filter: blur(22px)`).
- **Put modal action buttons in `footerActions`** (NOT inside body `children`)
  so the sculpted hull carves a dedicated bottom-right footer bay for them,
  using compliant half-pill (`- - >`) stacking (`standard` Cancel + `filled`
  `rounded="R"` primary confirm).
- `titlePlacement`: `'outside'` (default) or `'inside'`. `accentBorder`: defaults to `true`.
- Pass `role="alertdialog"` for destructive confirms (disables casual
  dismissal semantics for screen readers).
- `open` / `onOpenChange` for controlled close (required whenever a footer
  button dismisses the dialog).
- Custom trigger: `trigger={<IconButton .../>}` replaces `text`.

## Toast

```jsx
// At root, inside ThemeProvider > FlashProvider:
<ToastProvider placement="bottom-end">
  <App/>
</ToastProvider>

// Anywhere inside:
const toast = useToast();
toast.success({title: 'Saved', description: 'Changes persisted.'});
toast.error({title: 'Cannot save', description: 'Check the highlighted fields.'});
toast.info({title: 'No new hails', description: 'The channel is quiet.'});
toast.warning({title: 'Low shields', description: 'Reserve power at 18%.'});
```

- Renders as a **Minimal LCARS Elbow**: a constant-width `8px` concentric tone
  sweep framing a flat elevated ceramic card (`loading` pulses the elbow
  gently), with an optional inline Nebula `<Button size="S" rounded="R" />`
  action and a quiet dismiss button.
- `toast.loading(...)` returns an id you can `toast.update(id, ...)` or
  `toast.dismiss(id)`.
- Pass an optional `action: { label, onClick }` on a toast for undo/retry.
- Whole-page dark/preset apps must use `<ThemeProvider target="document">` so
  portalled toasts inherit the theme and style preset.

## Flash

```jsx
const {flash} = useFlash();
flash('success');                            // default subtle green/primary blink
flash('error', {repeats: 2, duration: 180}); // configurable
```

- `useFlash()` throws outside `<FlashProvider>` — mount it inside
  `ThemeProvider`, outside `ToastProvider`.
- In whole-page apps (`<ThemeProvider target="document">`), `<FlashProvider>`
  automatically mirrors `data-nb-flash` onto `<html>` (`target="auto"` default)
  so the page background, viewport perimeter, texts, buttons, panels, and
  tactile controls all pulse in lockstep; pass `target="subtree"` to scope a
  flash strictly to a container.
- **Always pair with `toast`**: `flash` is the ambient cue; `toast` carries
  the readable message.
