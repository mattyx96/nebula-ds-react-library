# Patch Improvements Plan (`fix/patch-improvements`)

Branch: `fix/patch-improvements` (branched from `main` / `v1.0.1`).

This document tracks the design-language updates, component work, bug fixes, and
example additions queued for the next iteration. Keep the doc mirrors in sync
when implementing each item (`docs/DESIGN_LANGUAGE.md`, `skills/nebula-ds/**`,
`README.md`, and `pnpm generate-llms` per `AGENTS.md`).

---

## 1. Design Language Updates (`docs/DESIGN_LANGUAGE.md` + mirrors)

Update the canonical visual authority and mirror the rules in
`skills/nebula-ds/references/**` (`design-language.md`, `composition.md`,
`components/actions.md`, `components/frame-layout.md`):

### 1.1 Primary color discipline
- **Rule:** The primary color (`--nb-primary-*`, `variant="filled"`,
  `accentBorder`, etc.) is **only** used to draw the user's attention to
  something important — such as a primary interaction or critical action.
- **Restriction:** It must **never** be used as a decorative or side visual
  element (e.g. flank icon buttons, ambient borders, decorative accents, or
  passive highlights).
- Audit existing examples and Storybook stories for incidental primary-color
  usage (such as filled/accented side-bay controls) and align them to neutral
  variants (`standard` / `outlined` / `text`) unless the action is truly the
  single primary interaction.

### 1.2 Sparing use of flank actions (`leftSideActions` / `rightSideActions`)
- **Rule:** Left and right flank actions on `Panel` should **not** be used by
  default on every panel — only when a view genuinely needs persistent
  side-rail tools (quick toggles, navigation pins, contextual actions).
- Most panels and cards should stick to `title`, `headerActions`, and/or
  `footerActions`, leaving clean vertical flanks.

### 1.3 Prefer the scooped hull for panels with titles or actions
- **Rule:** Use the sculpted/scooped `Panel` hull (`scooped={true}`, the
  default) **as much as possible** whenever a panel has a `title`,
  `headerActions`, or `footerActions`.
- Reserve flat panels (`scooped={false}` / `flat`) strictly for passive,
  content-only nested cards and wells that do not host docked titles or
  header/footer action bars.

---

## 2. New `Tooltip` Component + Required Button Tooltip Prop

### 2.1 Add `Tooltip` component
- Follow repo conventions:
  - `src/components/tooltip/Tooltip.tsx`
  - `src/components/tooltip/Tooltip.css` (flat, `nb-` prefixed, `--nb-*` tokens only)
  - `src/components/tooltip/__docs__/Tooltip.stories.tsx` (`tags: ['autodocs', '!dev']`, component doc description)
  - `src/components/tooltip/__test__/Tooltip.test.tsx`
  - `src/variants/tooltip/` (if variants are needed)
- If built with Zag.js, install `@zag-js/tooltip` pinned at **`1.43.0`** (no
  caret — see `AGENTS.md`) and call `restoreNativeFocus()` at module scope.
- Export `Tooltip` and its types from `index.ts`.
- Run `pnpm generate-llms` and document it in `skills/nebula-ds/references/components/overlays.md`
  (and `docs/DESIGN_LANGUAGE.md` if applicable).

### 2.2 Integrate `Tooltip` into `Button` and `IconButton` (retro-compatible)
- Files:
  - `src/components/button/Button.tsx`
  - `src/components/button/IconButton.tsx`
- Keep **100% backwards compatibility** (no breaking TypeScript changes):
  - Add **optional** `tooltip?: ReactNode` on `Button`.
  - Add **optional** `tooltip?: ReactNode | null` on `IconButton`:
    - When `tooltip` is provided, render it in `<Tooltip>` (and auto-populate
      `aria-label` when `tooltip` is a string and `aria-label` is omitted).
    - When `tooltip` is omitted (`undefined`), automatically fall back to
      `aria-label` so existing `<IconButton aria-label="..." />` usages gain
      tooltips automatically with zero breaking changes.
    - Pass `tooltip={null}` to suppress the tooltip explicitly; emit a dev-only
      warning when neither `tooltip` nor `aria-label` is provided.
- Showcase `Tooltip` and interactive sound controls in `src/pages/lab/ComponentLabPage.tsx`.
- Verify keyboard focus + hover behavior (including when a button is also a
  `menu` trigger or `disabled`).

---

## 3. Fix Sculpted `Panel` Hull Overlap With Title + Left Side Actions

### 3.1 Symptom
When `Panel` has a `title` (`titlePlacement="outside"`, same-row top-left cove)
and `leftSideActions` at higher corner roundness (`baseR > 16`, up to `24`),
the left edge between the bottom of the title cove and the top of the left side
bay renders a visible pinch/double-stroke seam where the two arcs meet.

### 3.2 Root Cause
In `src/components/panel/panelHull.ts`:

```ts
// Lines 117–118 & 126–127
const leftTopMin = bodyTop + (drawTLBay ? cTLH + rTL + 16 : baseR + 12);
const leftBotMax = B - (drawBLBay ? cFtrH + rFtr + 16 : baseR + 14);
const rightTopMin = bodyTop + (drawTRBay ? cTRH + rTR + 16 : baseR + 12);
const rightBotMax = B - (drawBRBay ? cFtrH + rFtr + 16 : baseR + 14);
```

- The top-left cove finishes its outer arc at `y = bodyTop + cTLH + rTL`.
- The left-side bay begins its top convex shoulder arc at `y = cLSTop - rLS`.
- Because `leftTopMin` adds a **hardcoded `+ 16`**, whenever `rLS > 16`
  (possible since `baseR` is clamped to `24`), `cLSTop - rLS` lands **above**
  `bodyTop + cTLH + rTL`. The closing `Z` segment then doubles back down along
  `x = L`, creating the self-overlapping notch seen in the screenshot.
- The exact same hardcoded clearance bug affects `leftBotMax`, `rightTopMin`,
  and `rightBotMax` relative to `rLS` / `rRS`.

### 3.3 Proposed Fix
- Compute side-bay vertical bounds (`leftTopMin`, `leftBotMax`, `rightTopMin`,
  `rightBotMax`) using the actual side shoulder radius (`rLS` / `rRS`) plus a
  minimum straight-edge gap (e.g. `rLS + minGap` instead of hardcoded `16`,
  `12`, `14`), **or** solve `rLS` / `rRS` after reserving enough clearance so
  adjacent corner/bay arcs can never cross or invert.
- Add unit tests in `src/components/panel/__test__/Panel.test.tsx` (or a
  dedicated `panelHull` test) verifying strictly monotonic Y coordinates along
  both vertical edges across `radius` values `0`–`24` when top/bottom bays and
  side bays coexist.

---

## 4. More Examples Without a Scrolling-Body Viewport Panel

Currently all four examples in `examples/` (`app-shell`, `todo-app`,
`expense-tracker`, `notes-app`) are built on the viewport-height `AppShell`
pattern where `.nb-panel__body` scrolls internally.

- Add examples that use **normal document/page scrolling** instead of locking
  the entire page inside a single fixed-height scrolling `Panel`.
- Include a **responsive header/navbar pattern with a divider and mobile burger
  menu** (collapsing cleanly into a mobile navigation drawer/bottom `Sheet`).
- For each new example:
  - Create `examples/<name>/<Name>Example.tsx` + `README.md`.
  - Register it in `examples/README.md` and `src/App.tsx` (and optionally a
    Storybook story).
  - Run `pnpm generate-llms`.

---

## 5. Style-Compliant Sound Effects (Tactile Audio Feedback)

Add optional, understated **hardware-style sound effects** across interactive
controls so actions carry tactile aerospace feedback consistent with Nebula's
clean-room sci-fi / NASA-punk aesthetic (crisp mechanical detents, muted relay
clicks, soft servo slides, subtle telemetry confirmations — never loud arcade
beeps or cartoon chimes).

- **Target interactions:**
  - `Button` / `IconButton` press (distinct soft click for standard vs. slightly
    firmer detent for primary `filled` action)
  - `Switch` toggle (mechanical rocker click on/off with subtle pitch offset)
  - `SegmentedControl` selection (crisp rail detent tick)
  - `Slider` detent steps (very quiet tick on step change, throttled)
  - `Checkbox` / `RadioGroup` selection
  - `Menu` / `Select` / `Dialog` / `Sheet` open & close (soft muted latch)
  - `Toast` / `Flash` feedback tones (subtle confirmation / warning / error
    telemetry cues)
- **Implementation approach:**
  - Build a lightweight Web Audio API synthesizer module (or zero-bloat sound
    engine) so no heavy external audio files are required, paired with a
    `SoundProvider` / `useSound()` hook (or integrated into provider setup with
    `enabled` / `volume` controls).
  - Default behavior & accessibility:
    - Respect browser autoplay rules (unlock `AudioContext` on first user
      interaction, fail silently if unavailable/blocked).
    - Expose a clear mute/enable toggle (defaulting carefully — e.g. opt-in or
      configurable at provider level so apps aren't noisy unexpectedly).
    - Respect reduced-motion / user preference ergonomics and keep sounds very
      short and low-volume.
    - Keep zero runtime overhead when disabled or in SSR/jsdom tests.

---

## 6. Reminder: Redefine Concept & Style Communication (Sci-Fi / NASA-Punk)

Currently the docs and copy frame Nebula primarily as **"LCARS and Bauhaus"**.
Reframe the positioning and communication across the repo so it clearly speaks
as **clean-room sci-fi / NASA-punk minimalism** (modular aerospace hardware
utility, diffuse high-key matte ceramics, tactile mechanical detents, single-point
safety orange contrast, and monospace flight-deck telemetry).

![Aesthetic Mood Board — Clean-Room NASA-Punk Minimalism](assets/nasapunk-mood-board.jpg)

- **Key reference pillars (from the mood board above):**
  - *Primary references:* *Oblivion* (2013), *Moon* (2009), *Starfield* /
    aerospace clean-room interiors, modular hardware utility.
  - **Architectural Form & Modular Hulls:** seamless curved composite hulls,
    recessed scooped panels, clinical aerospace bulkheads.
  - **Tactile Hardware & Aerospace Controls:** tactile mechanical detents,
    flush toggle bays, sterile functional interfaces.
  - **Telemetry, HUD & Data Graphics:** vector orbit trajectories, monospace
    telemetry, minimalist flight-deck instrumentation.
  - **Cinematic Atmosphere & Lighting:** diffuse shadowless illumination,
    high-key matte whites, single-point safety-orange contrast.
  - **Typography & Technical Grammar:** `Michroma` display, `Fragment Mono`
    telemetry, `Instrument Sans` utility body, subdued hazard chevrons and
    frame border guides.
- **Surfaces to update when doing the messaging pass:**
  - `docs/DESIGN_LANGUAGE.md` (Identity section & framing)
  - `README.md`
  - `src/stories/Introduction.mdx` and other Storybook MDX docs
  - `skills/nebula-ds/SKILL.md` and `skills/nebula-ds/references/design-language.md`
  - Dev-app landing/showcase copy (`src/pages/LandingConceptPage.tsx`, etc.)
  - Run `pnpm generate-llms` afterward.

---

## 7. Eliminate Hull Load Delay & Initial Layout Shift (FOUC)

### 7.1 Symptoms
On initial render (and page/route transitions), the sculpted `Panel` hull can
appear slightly late while child content, title, header actions, and flank
actions briefly render in the wrong positions before snapping into the carved
bays.

### 7.2 Root Causes in `src/components/panel/Panel.tsx`
1. **Post-paint `useEffect` measurements with zeroed initial state**
   (`Panel.tsx` lines 524–529, 532–548, 564–602):
   - `rootSize`, `tabSize`, `hdrSize`, `leftSideSize`, `rightSideSize`, and
     `ftrSize` all start at `{ width: 0, height: 0 }`.
   - Measurements and `--nb-scoop-base-r` sync run inside `useEffect` (which
     fires **after** the browser paints frame 1).
   - On frame 1, `hullPath` is `''`, `padTop/padBottom/padLeft/padRight` ignore
     the bays, `leftSideTopY` ignores the header height, and
     `isCompact`/`isSideCollapsed` default to `false` (flashing desktop layout
     on mobile before collapsing).
2. **Cascading re-renders across 6 separate state hooks**:
   - Up to 6 separate `ResizeObserver` instances each call their own `setState`,
     followed by a second `useLayoutEffect` re-measuring `rootRef` after
     padding/`minHeight` update.
3. **No pre-measurement visual/layout safeguard**:
   - While `hullPath === ''`, `.nb-panel--scooped` renders unframed content with
     wrong padding instead of hiding/holding geometry until the first
     synchronous measurement completes.
4. **Web font metric shift**:
   - When `Michroma` / `Instrument Sans` finish loading, the title tab changes
     width/height, triggering a visible late re-carve of the top-left cove.

### 7.3 Recommended Techniques (Priority Order)
1. **Measure synchronously in `useLayoutEffect` (quickest, highest impact):**
   - Switch initial `rootRef`, bay refs, and `readPanelScoopRadius` reads from
     `useEffect` to `useLayoutEffect` (with an SSR-safe guard, e.g.
     `typeof window !== 'undefined' ? useLayoutEffect : useEffect`).
   - React will measure and compute `hullPath`, padding, `leftSideTopY`, and
     `isCompact`/`isSideCollapsed` **before the browser paints frame 1**,
     eliminating the visible jump in client-side renders.
2. **Batch all bay measurements into one `ResizeObserver` + single state object:**
   - Replace the 6 separate `ResizeObserver` instances and 6 `useState` calls
     with one shared `ResizeObserver` that reads all refs together and updates
     a single `metrics` state object only when values actually change.
   - Reduces render cascades from 3–6 passes down to 1 initial settle.
3. **Hide or hold the panel until `isMeasured` is true (safety net for SSR/slow frames):**
   - Add a `data-nb-measured={hullPath ? 'true' : 'false'}` (or opacity/visibility)
     state only during the unmeasured frame so unframed content never flashes on
     top of bays.
   - Optionally pair with a **CSS fallback shell** (`border` + `border-radius`
     matching the surface/outline preset) rendered only while unmeasured so SSR
     HTML still looks like a clean card before hydration.
4. **Move static bay structure to CSS layout where possible:**
   - Keep `title` + `headerActions` in a real CSS flex row / grid header band
     and `footerActions` in a real CSS bottom row so their placement and body
     clearance come **directly from CSS layout on frame 1** (even before JS/SVG
     runs). The SVG hull then only *traces* already-correctly-placed bays
     instead of driving layout via JS-calculated inline `paddingTop`/`paddingBottom`.
5. **Prevent breakpoint flash on mobile:**
   - Initialize `isCompact` / `isSideCollapsed` from `window.matchMedia` (or CSS
     container queries for hiding/showing flank stacks) so mobile doesn't
     briefly render desktop flank actions before collapsing to `⋯`.
6. **Stabilize font-loading shifts:**
   - Ensure `Michroma` / `Instrument Sans` / `Fragment Mono` use
     `font-display: swap` with metric-matched fallback stacks (or CSS
     `size-adjust`) so the title tab changes width minimally when fonts load.
7. **Defer/throttle non-essential SVG updates during active resizing:**
   - When dragging the window edge, coalesce `ResizeObserver` callbacks via
     `requestAnimationFrame` so the SVG path updates smoothly once per frame.

---

## Verification Checklist (when implementing)

- [ ] `docs/DESIGN_LANGUAGE.md` updated (primary color rule, sparse flank actions, scooped-hull preference)
- [ ] `skills/nebula-ds/references/**` mirrored with the new rules
- [ ] `Tooltip` component implemented, exported, tested, and documented in Storybook
- [ ] `Button` and `IconButton` `tooltip` prop added (and rollout strategy decided for breaking change)
- [ ] `src/components/panel/panelHull.ts` seam/overlap bug fixed for all `radius` `0`–`24` with regression tests
- [ ] New document-scrolling examples added, including header/navbar with divider + mobile burger menu
- [ ] Style-compliant sound effects added for interactive controls (`Button`, `Switch`, `SegmentedControl`, etc.) with mute/volume controls
- [ ] Concept/style communication reframed from "LCARS and Bauhaus" to **clean-room sci-fi / NASA-punk** across docs, Storybook, and skills (using `docs/assets/nasapunk-mood-board.jpg`)
- [ ] Sculpted `Panel` hull load delay & FOUC addressed (`useLayoutEffect`, batched `ResizeObserver`, CSS-first bay placement / SSR fallback)
- [ ] `pnpm generate-llms` run after new component / example / doc additions
- [ ] `pnpm lint`, `pnpm test`, `pnpm build`, and `pnpm build-storybook` pass
