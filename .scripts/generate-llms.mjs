/**
 * Generates public/llms.txt — the machine-readable index served at the
 * Storybook host root. Plain text on purpose: an agent that can fetch one
 * URL gets the whole map of the design system.
 *
 * Run: pnpm generate-llms (or node .scripts/generate-llms.mjs)
 *
 * Every source path below is verified against the filesystem at generation
 * time, so a renamed component fails the build instead of shipping a dead
 * link. Keep the tables in sync with the repo (see AGENTS.md "Docs
 * ownership").
 */

import {writeFileSync, existsSync, mkdirSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'public');
const OUT = join(OUT_DIR, 'llms.txt');

const REPO = 'https://github.com/mattyx96/nebula-ds-react-library';
const SB = 'https://nebula-ds-react-library.irongalaxy.space';
const RAW = 'https://raw.githubusercontent.com/mattyx96/nebula-ds-react-library/main';

/** [name, group, source path, one-line description, storybook docs id] */
const COMPONENTS = [
  ['Button', 'actions', 'src/components/button/Button.tsx', 'Action button; variant roles: filled=primary (one per view), standard=secondary, outlined=tertiary, text=inline; supports optional menu prop for dropdown/sheet triggers.', 'components-button--docs'],
  ['IconButton', 'actions', 'src/components/button/IconButton.tsx', 'Icon-only button; requires icon + aria-label; supports optional menu prop.', 'components-iconbutton--docs'],
  ['Icon', 'actions', 'src/components/icon/Icon.tsx', 'Icon sizing wrapper (S/M/L).', null],
  ['Text', 'typography', 'src/components/typography/Typography.tsx', 'Typography: Michroma sci-fi display (display1-header3), Instrument Sans clean UI & body (header4-body5, button), Fragment Mono telemetry (caption/badges); classic preset preserves Orbitron + Roboto Mono.', 'foundations-typography--docs'],
  ['Input', 'forms', 'src/components/input/Input.tsx', 'Labeled field with helperText, errors list, optional clearable toggle, and LCARS stacked action end-cap.', 'components-input--docs'],
  ['Select', 'forms', 'src/components/select/Select.tsx', 'Listbox; value is string[] even single-select; multiple supported. Pass variant="standard" inside forms/toolbars so it does not compete with the primary filled submit button.', 'components-select--docs'],
  ['Checkbox', 'forms', 'src/components/checkbox/Checkbox.tsx', 'Checkbox incl. "indeterminate"; form participation via name/value.', 'components-checkbox--docs'],
  ['RadioGroup', 'forms', 'src/components/radioGroup/RadioGroup.tsx', 'Single-choice group from items array.', 'components-radiogroup--docs'],
  ['Switch', 'forms', 'src/components/switch/Switch.tsx', 'Braun/LCARS detent rocker switch with ridged sliding thumb and ON/OFF readout.', 'components-switch--docs'],
  ['SegmentedControl', 'forms', 'src/components/segmentedControl/SegmentedControl.tsx', 'Sculpted LCARS rail with gliding active capsule.', 'components-segmentedcontrol--docs'],
  ['Slider', 'forms', 'src/components/slider/Slider.tsx', 'Vernier detent fader with ridged thumb, graduated ticks, live readout, and optional snap stops.', 'components-slider--docs'],
  ['Menu', 'overlays', 'src/components/menu/Menu.tsx', 'Dropdown that becomes a bottom sheet on mobile (mode="auto"); items with icons/separators/disabled.', 'components-menu--docs'],
  ['Sheet', 'overlays', 'src/components/sheet/Sheet.tsx', 'Standalone bottom drawer with the Menu items API.', 'components-sheet--docs'],
  ['Dialog', 'overlays', 'src/components/dialog/Dialog.tsx', 'Modal dialog in a sculpted Panel hull over a frosted center-luminous backdrop; supports titlePlacement and footerActions.', 'components-dialog--docs'],
  ['ToastProvider / Toaster / useToast / createToastStore', 'feedback', 'src/components/toast/Toast.tsx', 'Minimal LCARS Elbow toasts (8px concentric tone sweep framing a flat ceramic card + optional inline Button action) via useToast().', 'components-toast--docs'],
  ['FlashProvider / useFlash', 'feedback', 'src/components/flash/FlashProvider.tsx', "Immersive whole-UI blink: flash('error'|'success', {repeats, duration}); auto-mirrors data-nb-flash to <html> inside ThemeProvider target=\"document\".", 'components-flash--docs'],
  ['Panel / PanelActionGroup (alias Paper)', 'layout', 'src/components/panel/Panel.tsx', 'Unified container (replaces FramePanel & FrameConnector): pure-CSS flat hierarchy surface (surface default/subtle/elevated, outline 50/200/500/700) that auto-engages a sculpted SVG hull with outside/inside title, independent left & right flanks, uniform cornerRadius, and responsive three-dots overflow whenever bay/hull props are passed.', 'components-panel--docs'],
  ['Horizon', 'layout', 'src/components/horizon/Horizon.tsx', 'Kinetic & orbital receding line band (modes: orbital [default], solar, telemetry, classic); aria-hidden it.', 'components-horizon--docs'],
  ['ThemeProvider / useTheme / themes / stylePresets', 'theme', 'src/components/themeProvider/ThemeProvider.tsx', 'Scopes data-nb-theme and data-nb-style (apollo-ceramic default, bauhaus-74, gemini-orbital, classic) to subtree or document.', 'components-themeprovider--docs'],
  ['useBreakpoint', 'hooks', 'src/hook/useBreakpoint.ts', 'Responsive breakpoint state {current, isDesktop, isMobile, isTablet}.', null],
];

/** [title, path, description] */
const DOCS = [
  ['Consumer contract (README)', 'README.md', 'Install (fonts + style import + providers), component map, quick usage, theming, release workflow.'],
  ['Design language', 'docs/DESIGN_LANGUAGE.md', 'CANONICAL visual authority: variant roles, LCARS corner & horizontal stacking grammar, hard rules (no literal colors/sizes), do/don\u0027t examples.'],
  ['Migration guide (v0.3 -> v2.0)', 'docs/MIGRATION.md', 'Breaking-change upgrade guide: Apollo Ceramic default, stylePresets, FramePanel/FrameConnector -> unified Panel + PanelActionGroup, upgraded Dialog/Toast/Input/Horizon, new controls.'],
  ['Palette', 'docs/PALETTE.md', 'Color roles, semantic tokens light/dark side by side, contrast constraints.'],
  ['Maintainer rules (AGENTS.md)', 'AGENTS.md', 'Rules for agents editing the repo: frozen variant names, zag pin, generated files, docs ownership.'],
  ['App shell example', 'examples/app-shell/README.md', 'Complete page recipe inside unified sculpted Panel with PanelActionGroup, flat nested Panel cards, tactile controls, and Flash+Toast feedback.'],
  ['Examples index', 'examples/README.md', 'Copyable compositions.'],
  ['Consumer skill', 'skills/nebula-ds/SKILL.md', 'Installable agent skill: workflow, consumer rules, load-by-task routing to references/.'],
  ['Skill: design language', 'skills/nebula-ds/references/design-language.md', 'Consumer view of the visual system.'],
  ['Skill: composition', 'skills/nebula-ds/references/composition.md', 'Providers, page/frame/form patterns, feedback wiring, responsive actions.'],
  ['Skill: theming', 'skills/nebula-ds/references/theming.md', 'Setup order, theme switching, reading token values in JS.'],
  ['Skill: accessibility', 'skills/nebula-ds/references/accessibility.md', 'Names, focus, keyboard, form errors, contrast.'],
  ['Skill: component index', 'skills/nebula-ds/references/components/index.md', 'Routes every export to its family reference; choosing-between table.'],
  ['Cold-start scenarios', 'skills/NEBULA_SCENARIOS.md', 'Prompts + rubric to verify an agent can build on-system UI from the skill alone.'],
  ['Agent-usability plan', 'rework/REWORK-006-agent-usability.md', 'The plan behind this documentation layer.'],
];

// --- verify every referenced path exists -------------------------------
const missing = [];
for (const [, , path] of COMPONENTS) {
  if (!existsSync(join(ROOT, path))) missing.push(path);
}
for (const [, path] of DOCS) {
  if (!existsSync(join(ROOT, path))) missing.push(path);
}
if (missing.length > 0) {
  console.error('llms.txt generation failed — paths no longer exist:');
  for (const path of missing) console.error(`  - ${path}`);
  process.exit(1);
}

// --- emit --------------------------------------------------------------
const lines = [];
lines.push('# Nebula Design System');
lines.push('');
lines.push('> Retro-futuristic React 19 component library (LCARS-inspired, Apollo Ceramic default with Michroma + Instrument Sans + Fragment Mono, 4 switchable style presets, token-driven). npm: nebula-ds-react-library. Import the stylesheet once: `import \'nebula-ds-react-library/style\'`. Load Michroma, Instrument Sans & Fragment Mono fonts. Wrap in ThemeProvider (target="document") > FlashProvider > ToastProvider. Never use literal colors — everything is var(--nb-*).');
lines.push('');
lines.push('Storybook (rendered evidence): ' + SB);
lines.push('npm package: https://www.npmjs.com/package/nebula-ds-react-library');
lines.push('');

lines.push('## Docs');
for (const [title, path, description] of DOCS) {
  lines.push(`- [${title}](${RAW}/${path}): ${description}`);
}
lines.push('');

lines.push('## Components');
lines.push('API detail: the source file (linked) carries JSDoc on every prop; Storybook renders each at the docs path. Variants: size S/M/L; rounded Default/R/L; one filled primary per view.');
const byGroup = new Map();
for (const entry of COMPONENTS) {
  const group = entry[1];
  if (!byGroup.has(group)) byGroup.set(group, []);
  byGroup.get(group).push(entry);
}
for (const [group, entries] of byGroup) {
  lines.push('');
  lines.push(`### ${group}`);
  for (const [name, , path, description, docsId] of entries) {
    const storybook = docsId ? ` Storybook: ${SB}/?path=/docs/${docsId}.` : '';
    lines.push(`- [${name}](${RAW}/${path}): ${description}${storybook}`);
  }
}
lines.push('');

lines.push('## Rules agents break most often');
lines.push('1. One `filled` Button per view/panel (pass `variant="standard"` on `Select` inside forms); horizontal button rows form pills (`< - - >`) or half-pills (`- - >`), never inward-pointing caps (`> - -`).');
lines.push('2. Use unified `Panel` + `PanelActionGroup` for page shells and consoles (`FramePanel` and `FrameConnector` were removed in 2.0): scoop the outer shell by passing bay props, and keep nested `Panel` cards flat (`surface="default"`, `outline="200"`).');
lines.push('3. Put `Dialog` action buttons in `footerActions` (not inside body `children`) so the sculpted hull carves a footer bay for them.');
lines.push('4. `Menu` and `<Button menu={...} />` switch to a bottom sheet on mobile by itself (mode="auto") — do not hand-roll a useBreakpoint switch.');
lines.push('5. `SegmentedControl` takes `options` (not `items`), `Slider` takes `unit` + `stops`, and `Select` stores `value` as `string[]` even for single-select.');
lines.push('6. Feedback = flash() AND toast together on submit results.');
lines.push('7. No literal colors/fonts/sizes/spacings/radii — var(--nb-*) tokens or Text variants only.');
lines.push('8. Whole-page apps need `<ThemeProvider target="document">` — the default subtree mode leaves the page background and portalled popups on the light :root default (two themes on one page).');
lines.push('');

mkdirSync(OUT_DIR, {recursive: true});
writeFileSync(OUT, `${lines.join('\n')}\n`, 'utf8');
console.log(`public/llms.txt written (${lines.length} lines, ${COMPONENTS.length} components, ${DOCS.length} docs).`);
