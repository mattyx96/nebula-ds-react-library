import type {StylePreset} from '../components/themeProvider/themeContext.ts';

export type StylePropositionId = StylePreset;

export interface StyleProposition {
  id: StylePropositionId;
  name: string;
  shortLabel: string;
  delta: string;
  cornerSignature: string;
  tagline: string;
  meaning: string;
  changes: string[];
  fonts: {
    display: string;
    mono: string;
  };
  swatches: {
    light: string[];
    dark: string[];
  };
}

export const STYLE_PROPOSITIONS: StyleProposition[] = [
  {
    id: 'apollo-ceramic',
    name: 'Apollo Ceramic',
    shortLabel: 'Apollo Ceramic',
    delta: 'Default (2.0)',
    cornerSignature: 'Precision 6px · 14px hull · 32px sweep',
    tagline: 'Braun SK 4 & Apollo flight-deck polish — warm alabaster, deep anodized slate, calm instrument ergonomics.',
    meaning:
      'Nebula 2.0 default preset. Pairs sci-fi Michroma display headlines with crisp Instrument Sans UI & body prose and Fragment Mono telemetry on warm ceramic surfaces.',
    changes: [
      'Warm alabaster (#F4F2EC) light & deep anodized slate (#1B1D20) dark',
      'Michroma sci-fi display (Display–H3) + Instrument Sans UI/body + Fragment Mono telemetry',
      'Ergonomic control heights (S 36px / M 46px / L 56px) with matched optical icon compensation',
      'Richer burnt-apricot primary (#E87424) with verified WCAG AA contrast',
    ],
    fonts: {
      display: 'Michroma',
      mono: 'Instrument Sans + Fragment Mono',
    },
    swatches: {
      light: ['#F4F2EC', '#EAE6DC', '#222428', '#E87424', '#C94A29'],
      dark: ['#1B1D20', '#26292E', '#F1EFE9', '#F0883E', '#E25A3B'],
    },
  },
  {
    id: 'bauhaus-74',
    name: "Bauhaus '74",
    shortLabel: "Bauhaus '74",
    delta: 'Modernist 70s editorial',
    cornerSignature: 'Crisp 4px · 18px hull · 36px arc',
    tagline: '1975 NASA Graphics Standards Manual meets Dieter Rams — gallery paper, stark ink rings, signal vermilion.',
    meaning:
      'Elevates the Bauhaus + 1970s industrial pillar so Nebula thrives in serious web apps, creative tools, and editorial products while keeping LCARS corner grammar.',
    changes: [
      'Space Grotesk (tight architectural display tracking) + Space Mono body copy',
      'Gallery paper (#F7F5F0) / Bakelite black (#171716) + Signal Vermilion (#E85420)',
      'Tighter 4px baseline corners contrasting sharply against bold 36px LCARS sweeps',
      'Cobalt blue focus rings (#1F567D) and strong typographic hierarchy',
    ],
    fonts: {
      display: 'Space Grotesk',
      mono: 'Space Mono',
    },
    swatches: {
      light: ['#F7F5F0', '#EBE7DE', '#151514', '#E85420', '#1F567D'],
      dark: ['#171716', '#242422', '#F4F1EA', '#F26430', '#6EB0DE'],
    },
  },
  {
    id: 'gemini-orbital',
    name: 'Gemini Orbital',
    shortLabel: 'Gemini Orbital',
    delta: 'Cool titanium aerospace',
    cornerSignature: 'Soft 12px · 22px hull · 40px cap',
    tagline: 'NASA Gemini titanium & Olivetti Programma 101 — cool anodized alloy paired with apricot-orange & orbital teal.',
    meaning:
      'Reimagines Nebula in cool aerospace titanium with Exo 2 + Space Mono, softer baseline corners, launchpad apricot-orange primary actions, and orbital teal accents.',
    changes: [
      'Exo 2 (open geometric aerospace sans) + Space Mono body copy',
      'Softer 12px baseline corners & clean 40px LCARS button caps',
      'Cool pearl-titanium light & orbital twilight-slate dark surfaces',
      'Launchpad apricot-orange (#EA732E) paired with orbital teal-mint (#1E847F)',
    ],
    fonts: {
      display: 'Exo 2',
      mono: 'Space Mono',
    },
    swatches: {
      light: ['#EEF1F3', '#E0E6EA', '#1A222B', '#EA732E', '#1E847F'],
      dark: ['#131A22', '#1E2834', '#ECF1F5', '#F48B44', '#3BC4B5'],
    },
  },
  {
    id: 'classic',
    name: 'Classic Nebula (v0.3)',
    shortLabel: 'Classic',
    delta: 'Original baseline',
    cornerSignature: 'Classic 8px · 18px hull · 40px cap',
    tagline: 'Original v0.3 bone, graphite & Nebula orange preserved as an opt-in preset with all UX fixes applied.',
    meaning:
      'Preserves the original bone (#E9E9E1) / charcoal (#3E3E3D) palette and Orbitron + Roboto Mono pairing for side-by-side comparison and gradual migrations.',
    changes: [
      'Original bone & graphite palette with repaired fluid clamp() heading scale',
      'Button, Input, Menu, Select & Sheet fonts scale cleanly across S/M/L',
      'Panel large-corner padding prevents text clipping on round="lg"',
      'Portal sizing & dark-mode document theming restored',
    ],
    fonts: {
      display: 'Orbitron',
      mono: 'Roboto Mono',
    },
    swatches: {
      light: ['#E9E9E1', '#DEDED3', '#3E3E3D', '#E6873E', '#E35A3D'],
      dark: ['#3E3E3D', '#575757', '#E9E9E1', '#E6873E', '#E35A3D'],
    },
  },
];

export const getStyleProposition = (id: StylePropositionId): StyleProposition =>
  STYLE_PROPOSITIONS.find((item) => item.id === id) ?? STYLE_PROPOSITIONS[0];
