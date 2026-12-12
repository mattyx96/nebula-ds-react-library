# Forms

All form controls accept controlled `value`/`onChange` (or `onValueChange` /
`onCheckedChange`) as well as uncontrolled `defaultValue`/`defaultChecked`,
and surface validation inline.

## Input

```jsx
<Input
  label="Email"
  type="email"
  isRequired
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  errors={emailError}
/>
```

- `label` (string) or `labelContent` (custom node); `isRequired` renders `*`.
- `helperText`: hint under the field. `errors?: string[]`: switches the
  field to its error styling and lists the messages below.
- `size`: `S | M | L`; `variant`: `standard | outlined | filled`;
  `rounded`: `Default | R | L`; `fullWidth`.
- **LCARS stacked action + inline clear**: pass `action` (e.g.
  `<Button size="M" variant="filled" rounded="R" text="Send"/>`) to dock a
  button seamlessly to the right end-cap — `Input` automatically shapes its
  well as `rounded="L"`. Pass `clearable` + `onClear` to render an inline
  clear (`×`) button whenever `value` is non-empty.

```jsx
<Input
  label="Subspace command"
  value={cmd}
  onChange={(e) => setCmd(e.target.value)}
  clearable
  onClear={() => setCmd('')}
  action={<Button size="M" variant="filled" rounded="R" text="Transmit"/>}
/>
```

## Select

```jsx
<Select
  label="Rank"
  variant="standard"
  placeholder="Pick a rank"
  indicator={<ChevronDownIcon width={16} height={16}/>}
  items={[
    {value: 'ensign', label: 'Ensign'},
    {value: 'captain', label: 'Captain'},
  ]}
  value={rank}
  onValueChange={setRank}
  invalid={Boolean(rankError)}
/>
```

- **Important emphasis rule**: `Select` defaults to `variant="filled"`. Inside
  forms and toolbars, **always pass `variant="standard"`** so the dropdown
  trigger does not compete visually with the single primary `filled` submit
  button!
- **`value` is `string[]` even for single-select** (`['ensign']`, or `[]` for
  empty). `onValueChange` gives `string[]`.
- `multiple` enables multi-select.
- `indicator`: the chevron icon (pass a 16 px heroicon).
- `invalid`: sets the error outline; render the message yourself underneath.
- `size`, `variant`, `rounded` (`Default | R | L`), `disabled`.

## Switch (Braun / LCARS detent rocker)

```jsx
<Switch
  label="Deflector shields"
  description="Route auxiliary power to forward grid"
  checked={shields}
  onCheckedChange={setShields}
/>
```

- Instant binary setting control (prefer `Switch` over `Checkbox` for
  hardware/preference toggles; keep `Checkbox` for form agreements and
  multi-select lists).
- Props: `label` (required), `description?`, `checked?`, `defaultChecked?`,
  `onCheckedChange?: (checked: boolean) => void`, `onLabel = 'ON'`,
  `offLabel = 'OFF'`, `disabled?`.
- Renders `<button role="switch" aria-checked={...}>`.

## SegmentedControl (gliding LCARS rail)

```jsx
<SegmentedControl
  label="Drive mode"
  options={[
    {value: 'dock', label: 'Dock'},
    {value: 'impulse', label: 'Impulse'},
    {value: 'warp', label: 'Warp'},
  ]}
  value={driveMode}
  onValueChange={setDriveMode}
/>
```

- Best for 2–4 mutually exclusive modes where every option should stay
  visible at once.
- Props: `options: { value: string; label: string; disabled?: boolean }[]`
  (note the prop is **`options`**, not `items`!), `label?`, `value?`,
  `defaultValue?`, `onValueChange?: (value: string) => void`, `disabled?`.
- Renders `role="radiogroup"` with arrow-key navigation and a gliding solid
  primary capsule beneath the active option.

## Slider (vernier detent fader)

```jsx
<Slider
  label="Reactor output"
  min={0}
  max={100}
  step={2}
  unit="%"
  stops={[0, 25, 50, 75, 100]}
  value={output}
  onValueChange={setOutput}
/>
```

- Linear range fader with ridged thumb, graduated vernier ticks, live numeric
  readout, and optional quick-snap detent stop buttons (`stops`).
- Props: `label` (required), `value?`, `defaultValue = 50`, `min = 0`,
  `max = 100`, `step = 1`, `unit = '%'`, `stops?: number[]`,
  `onValueChange?: (value: number) => void`, `disabled?`.

## Checkbox

```jsx
<Checkbox
  label="Remember me"
  checked={remember}
  onCheckedChange={(checked) => setRemember(checked === true)}
  invalid={Boolean(termsError)}
/>
```

- `checked` is `boolean | 'indeterminate'` — compare `checked === true` when
  storing a boolean.
- `name` / `value` let it participate in native form submissions.
- `disabled`, `invalid`, `size` (`S | M | L`).

## RadioGroup

```jsx
<RadioGroup
  label="Division"
  orientation="horizontal"
  items={[
    {value: 'command', label: 'Command'},
    {value: 'operations', label: 'Operations'},
  ]}
  value={division}
  onValueChange={setDivision}
  invalid={Boolean(divisionError)}
/>
```

- `value` is `string | null`. `orientation`: `'vertical'` (default) or
  `'horizontal'`.
- `items`: `{ value, label, disabled? }[]`.
- Prefer `SegmentedControl` for compact toolbar/console mode pickers (2–4
  short labels) and `RadioGroup` for standard form questions.

## Validation pattern

Keep one state object + a `submitted` flag; derive error strings on render;
on submit, if any error exists call `flash('error')` + `toast.error(...)`
and return early. See `src/recipes/__docs__/SignUpForm.stories.tsx` and
`SettingsForm.stories.tsx`.
