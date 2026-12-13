# Actions & display

## Button

```jsx
<Button variant="filled" rounded="R" onClick={save}>Save</Button>
<Button variant="standard" size="S">Cancel</Button>
```

- Variants (roles fixed): `filled` primary — **one per view/panel**;
  `standard` secondary/group default; `outlined` tertiary emphasis;
  `text` inline/quiet.
- `size`: `S` / `M` (default) / `L`. `rounded`: `Default | R | L` (the corner
  variants `RTop`/`RBottom`/`LTop`/`LBottom` were removed in 2.0).
- Horizontal button stacks must form a full pill (`< - - >`: `L`, `Default`…, `R`)
  or half-pill (`- - >` / `< - -`), never inward-pointing caps (`> - -`, `- > -`).
- `menu`: optional `{ items, onSelect?, align?, sideOffset?, mode?, title?, ariaLabel?, ... }`
  turns any `Button` into a responsive `Menu` / mobile `Sheet` trigger while
  preserving all `Button` variants, sizes, rounded caps, icons, and `disabled`.
- Label: `children` preferred; `text` is a string shorthand. Both render if
  both are passed (`text` first) — pick one.
- Icons: `leftIcon` / `rightIcon` (any `@heroicons/react` node; sized by `size`).
- Native props pass through; renders `type="button"` — pass
  `type="submit"` inside forms. No `href` prop: wrap in `<a>` for links.
- Disabled: 0.5 opacity, `cursor: not-allowed` — no extra styling needed.

## IconButton

```jsx
<IconButton
  variant="standard"
  icon={<BellIcon width={16} height={16} aria-hidden="true"/>}
  aria-label="Notifications"
/>
```

- `icon` required; same `variant` / `size` / `rounded` / `menu` vocabulary as `Button`.
- **Always pass `aria-label`** — an icon has no accessible name.
- Rules inherit from `Button`: one `filled` icon action at most, `standard`
  for toolbars, `rounded="L"` on left flanks and `rounded="R"` on right flanks.

## Icon

Sizing wrapper for inline icons (`S`/`M`/`L`); spreads native div props, so
`aria-hidden`/`style`/`title` work. You rarely use it directly — `Button` and
`IconButton` wrap their icon slots for you.

## Text

```jsx
<Text component="h2" variant="header2">Warp core</Text>
<Text component="p" variant="body1">Full impulse.</Text>
```

- `variant` = the type role; `component` = the HTML tag. Independent.
- **Michroma** (sci-fi display): `display1`, `display2`, `header1`–`header3`
  (fluid `clamp()` sizing and optical tracking).
- **Instrument Sans** (clean UI & prose): `header4`–`header6`, `body1`–`body5`,
  `button`.
- **Fragment Mono** (telemetry): `caption`, badges, switch/slider readouts
  (`classic` preset preserves `Orbitron` + `Roboto Mono`).
- `text` prop is a string shorthand; `children` wins if both are passed.
- Never hand-set font-family/size/weight — if a role is missing, the
  library's variants get extended, not your app's CSS.
