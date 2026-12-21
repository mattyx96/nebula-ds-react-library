import type {StylePreset, Theme} from '../components/themeProvider/themeContext.ts';

export type FontPairingId = 'apollo' | 'bauhaus' | 'orbital' | 'classic';
export type DensityId = 'compact' | 'default' | 'spacious';

export interface CustomThemeColors {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  border: string;
}

export interface CustomThemeConfig {
  name: string;
  baseMode: Theme;
  colors: CustomThemeColors;
  roundness: number; // 0..24 px baseline radius
  fontPairing: FontPairingId;
  density: DensityId;
}

export const CUSTOM_THEME_STORAGE_KEY = 'nebula-ds:custom-theme:v1';
const CUSTOM_THEME_STYLE_ID = 'nb-custom-theme-overrides';

export const THEME_STARTERS: Array<{
  id: string;
  label: string;
  basePreset: StylePreset;
  config: CustomThemeConfig;
}> = [
  {
    id: 'apollo-light',
    label: 'Apollo Light',
    basePreset: 'apollo-ceramic',
    config: {
      name: 'Apollo Ceramic Custom',
      baseMode: 'light',
      colors: {
        primary: '#e87424',
        secondary: '#c94a29',
        background: '#f4f2ec',
        surface: '#f8f7f3',
        text: '#222428',
        border: '#d4cec2',
      },
      roundness: 10,
      fontPairing: 'apollo',
      density: 'default',
    },
  },
  {
    id: 'apollo-dark',
    label: 'Apollo Dark',
    basePreset: 'apollo-ceramic',
    config: {
      name: 'Apollo Slate Custom',
      baseMode: 'dark',
      colors: {
        primary: '#f0883e',
        secondary: '#e25a3b',
        background: '#1b1d20',
        surface: '#22252a',
        text: '#f1efe9',
        border: '#464b54',
      },
      roundness: 10,
      fontPairing: 'apollo',
      density: 'default',
    },
  },
  {
    id: 'bauhaus-light',
    label: "Bauhaus '74",
    basePreset: 'bauhaus-74',
    config: {
      name: 'Bauhaus Editorial',
      baseMode: 'light',
      colors: {
        primary: '#e85420',
        secondary: '#1f567d',
        background: '#f7f5f0',
        surface: '#fcfbf8',
        text: '#151514',
        border: '#c9c4b8',
      },
      roundness: 4,
      fontPairing: 'bauhaus',
      density: 'default',
    },
  },
  {
    id: 'orbital-dark',
    label: 'Orbital Teal',
    basePreset: 'gemini-orbital',
    config: {
      name: 'Orbital Night',
      baseMode: 'dark',
      colors: {
        primary: '#2eb8ac',
        secondary: '#f08a4b',
        background: '#14191f',
        surface: '#1b222a',
        text: '#eef2f6',
        border: '#35414f',
      },
      roundness: 12,
      fontPairing: 'orbital',
      density: 'default',
    },
  },
];

export const DEFAULT_CUSTOM_THEME: CustomThemeConfig = THEME_STARTERS[0].config;

const HEX_SHORT_RE = /^#?([0-9a-f]{3})$/i;
const HEX_FULL_RE = /^#?([0-9a-f]{6})$/i;

export const normalizeHex = (raw: string): string | null => {
  const trimmed = raw.trim();
  const shortMatch = HEX_SHORT_RE.exec(trimmed);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1].split('');
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  const fullMatch = HEX_FULL_RE.exec(trimmed);
  if (fullMatch) {
    return `#${fullMatch[1].toLowerCase()}`;
  }
  return null;
};

const hexToRgb = (hex: string): [number, number, number] => {
  const normalized = normalizeHex(hex) ?? '#000000';
  const num = parseInt(normalized.slice(1), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const rgbToHex = (r: number, g: number, b: number): string => {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
};

const mixHex = (hexA: string, hexB: string, weightB: number): string => {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex(r1 * (1 - w) + r2 * w, g1 * (1 - w) + g2 * w, b1 * (1 - w) + b2 * w);
};

const getRelativeLuminance = (hex: string): number => {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const getContrastInk = (bgHex: string): string =>
  getRelativeLuminance(bgHex) > 0.36 ? '#141517' : '#ffffff';

const FONT_DECLARATIONS: Record<FontPairingId, Record<string, string>> = {
  apollo: {
    '--nb-font-families-orbitron':
      "'Instrument Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    '--nb-font-families-roboto-mono':
      "'Instrument Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    '--nb-font-families-mono': "'Fragment Mono', monospace",
    '--nb-display1': "400 54px/1.12 'Michroma', sans-serif",
    '--nb-display2': "400 44px/1.14 'Michroma', sans-serif",
    '--nb-header1': "400 34px/1.18 'Michroma', sans-serif",
    '--nb-header2': "400 26px/1.22 'Michroma', sans-serif",
    '--nb-header3': "400 20px/1.26 'Michroma', sans-serif",
    '--nb-header4': "500 20px/1.24 'Instrument Sans', sans-serif",
    '--nb-header5': "500 17px/1.3 'Instrument Sans', sans-serif",
    '--nb-header6': "600 15px/1.35 'Instrument Sans', sans-serif",
    '--nb-body1': "400 16px/1.58 'Instrument Sans', sans-serif",
    '--nb-body2': "400 15px/1.54 'Instrument Sans', sans-serif",
    '--nb-body3': "400 14px/1.5 'Instrument Sans', sans-serif",
    '--nb-body4': "400 13px/1.45 'Instrument Sans', sans-serif",
    '--nb-body5': "400 12px/1.4 'Instrument Sans', sans-serif",
    '--nb-button': "500 13px/1.2 'Instrument Sans', sans-serif",
    '--nb-caption': "400 11px/1.3 'Fragment Mono', monospace",
  },
  bauhaus: {
    '--nb-font-families-orbitron': "'Space Grotesk', sans-serif",
    '--nb-font-families-roboto-mono': "'Space Mono', monospace",
    '--nb-font-families-mono': "'Space Mono', monospace",
    '--nb-display1': "700 72px/1.02 'Space Grotesk', sans-serif",
    '--nb-display2': "700 58px/1.05 'Space Grotesk', sans-serif",
    '--nb-header1': "700 46px/1.1 'Space Grotesk', sans-serif",
    '--nb-header2': "700 34px/1.14 'Space Grotesk', sans-serif",
    '--nb-header3': "600 28px/1.18 'Space Grotesk', sans-serif",
    '--nb-header4': "600 22px/1.22 'Space Grotesk', sans-serif",
    '--nb-header5': "600 19px/1.26 'Space Grotesk', sans-serif",
    '--nb-header6': "600 16px/1.3 'Space Grotesk', sans-serif",
    '--nb-body1': "400 15px/1.6 'Space Mono', monospace",
    '--nb-body2': "400 14px/1.55 'Space Mono', monospace",
    '--nb-body3': "400 13px/1.5 'Space Mono', monospace",
    '--nb-body4': "400 12px/1.45 'Space Mono', monospace",
    '--nb-body5': "400 12px/1.4 'Space Mono', monospace",
    '--nb-button': "600 14px/1.2 'Space Grotesk', sans-serif",
    '--nb-caption': "600 11px/1.3 'Space Grotesk', sans-serif",
  },
  orbital: {
    '--nb-font-families-orbitron': "'Exo 2', sans-serif",
    '--nb-font-families-roboto-mono': "'Space Mono', monospace",
    '--nb-font-families-mono': "'Space Mono', monospace",
    '--nb-display1': "700 72px/1.04 'Exo 2', sans-serif",
    '--nb-display2': "700 58px/1.06 'Exo 2', sans-serif",
    '--nb-header1': "700 46px/1.12 'Exo 2', sans-serif",
    '--nb-header2': "700 34px/1.16 'Exo 2', sans-serif",
    '--nb-header3': "600 28px/1.2 'Exo 2', sans-serif",
    '--nb-header4': "600 22px/1.24 'Exo 2', sans-serif",
    '--nb-header5': "600 19px/1.28 'Exo 2', sans-serif",
    '--nb-header6': "600 16px/1.32 'Exo 2', sans-serif",
    '--nb-body1': "400 15px/1.55 'Space Mono', monospace",
    '--nb-body2': "400 14px/1.5 'Space Mono', monospace",
    '--nb-body3': "400 13px/1.45 'Space Mono', monospace",
    '--nb-body4': "400 12px/1.4 'Space Mono', monospace",
    '--nb-body5': "400 12px/1.35 'Space Mono', monospace",
    '--nb-button': "600 14px/1.2 'Exo 2', sans-serif",
    '--nb-caption': "700 11px/1.25 'Exo 2', sans-serif",
  },
  classic: {
    '--nb-font-families-orbitron': 'Orbitron, sans-serif',
    '--nb-font-families-roboto-mono': "'Roboto Mono', monospace",
    '--nb-font-families-mono': "'Roboto Mono', monospace",
    '--nb-display1': '700 72px/1.1 Orbitron, sans-serif',
    '--nb-display2': '700 58px/1.1 Orbitron, sans-serif',
    '--nb-header1': '700 46px/1.14 Orbitron, sans-serif',
    '--nb-header2': '700 34px/1.18 Orbitron, sans-serif',
    '--nb-header3': '700 28px/1.22 Orbitron, sans-serif',
    '--nb-header4': '700 22px/1.25 Orbitron, sans-serif',
    '--nb-header5': '700 19px/1.28 Orbitron, sans-serif',
    '--nb-header6': '700 16px/1.3 Orbitron, sans-serif',
    '--nb-body1': "400 16px/1.5 'Roboto Mono', monospace",
    '--nb-body2': "400 14px/1.48 'Roboto Mono', monospace",
    '--nb-body3': "400 13px/1.45 'Roboto Mono', monospace",
    '--nb-body4': "400 12px/1.4 'Roboto Mono', monospace",
    '--nb-body5': "400 11px/1.35 'Roboto Mono', monospace",
    '--nb-button': '600 13px/1.2 Orbitron, sans-serif',
    '--nb-caption': '500 10px/1.1 Orbitron, sans-serif',
  },
};

const DENSITY_DECLARATIONS: Record<DensityId, Record<string, string>> = {
  compact: {
    '--nb-button-sm': '32px',
    '--nb-button-md': '40px',
    '--nb-button-lg': '48px',
    '--nb-button-spacing-xs-h-default': '12px',
    '--nb-button-spacing-xs-v-default': '4px',
    '--nb-button-spacing-xs-compensation': '9px',
    '--nb-button-spacing-md-h-default': '18px',
    '--nb-button-spacing-md-v-default': '8px',
    '--nb-button-spacing-md-compensation': '13px',
    '--nb-button-spacing-lg-h-default': '24px',
    '--nb-button-spacing-lg-v-default': '10px',
    '--nb-button-spacing-lg-compensation': '21px',
  },
  default: {
    '--nb-button-sm': '36px',
    '--nb-button-md': '46px',
    '--nb-button-lg': '56px',
    '--nb-button-spacing-xs-h-default': '14px',
    '--nb-button-spacing-xs-v-default': '6px',
    '--nb-button-spacing-xs-compensation': '11px',
    '--nb-button-spacing-md-h-default': '24px',
    '--nb-button-spacing-md-v-default': '10px',
    '--nb-button-spacing-md-compensation': '19px',
    '--nb-button-spacing-lg-h-default': '32px',
    '--nb-button-spacing-lg-v-default': '14px',
    '--nb-button-spacing-lg-compensation': '29px',
  },
  spacious: {
    '--nb-button-sm': '42px',
    '--nb-button-md': '52px',
    '--nb-button-lg': '62px',
    '--nb-button-spacing-xs-h-default': '18px',
    '--nb-button-spacing-xs-v-default': '8px',
    '--nb-button-spacing-xs-compensation': '15px',
    '--nb-button-spacing-md-h-default': '28px',
    '--nb-button-spacing-md-v-default': '12px',
    '--nb-button-spacing-md-compensation': '23px',
    '--nb-button-spacing-lg-h-default': '38px',
    '--nb-button-spacing-lg-v-default': '16px',
    '--nb-button-spacing-lg-compensation': '35px',
  },
};

export const buildCustomThemeVars = (config: CustomThemeConfig): Record<string, string> => {
  const {colors, roundness, fontPairing, density} = config;
  const primary = normalizeHex(colors.primary) ?? '#e87424';
  const secondary = normalizeHex(colors.secondary) ?? '#c94a29';
  const background = normalizeHex(colors.background) ?? '#f4f2ec';
  const surface = normalizeHex(colors.surface) ?? '#f8f7f3';
  const text = normalizeHex(colors.text) ?? '#222428';
  const border = normalizeHex(colors.border) ?? '#d4cec2';

  const isDark = getRelativeLuminance(background) < 0.25;
  const [pr, pg, pb] = hexToRgb(primary);
  const bgSecondary = mixHex(background, border, isDark ? 0.25 : 0.35);
  const frameBg = mixHex(background, border, 0.65);
  const surfacePressed = mixHex(surface, border, 0.45);
  const mutedText = mixHex(text, background, 0.38);
  const placeholderText = mixHex(text, background, 0.52);
  const contrast50 = mixHex(background, text, 0.08);
  const borderMuted = mixHex(border, text, 0.28);

  const r = Math.max(0, Math.min(24, Math.round(roundness)));
  const rSm = Math.max(0, Math.round(r * 0.5));
  const rMdLg = Math.max(0, Math.round(r * 0.6));
  const scoopR = Math.max(4, Math.round(r * 1.1 + 4));

  return {
    '--nb-primary-500': primary,
    '--nb-primary-accessible': isDark ? primary : mixHex(primary, '#000000', 0.22),
    '--nb-primary-300': mixHex(primary, surface, 0.38),
    '--nb-orange-500': primary,
    '--nb-secondary-500': secondary,
    '--nb-secondary-300': mixHex(secondary, surface, 0.35),
    '--nb-red-500': secondary,
    '--nb-core-error-1': secondary,

    '--nb-background-primary': background,
    '--nb-background-secondary-default': bgSecondary,
    '--nb-background-accent-200': border,
    '--nb-background-accent-500': borderMuted,
    '--nb-background-contrast-primary-50': contrast50,
    '--nb-background-contrast-primary-200': mutedText,
    '--nb-background-contrast-primary-500': text,
    '--nb-background-contrast-secondary': isDark ? '#ffffff' : '#000000',

    '--nb-frame-background-primary': frameBg,
    '--nb-paper-background-primary': surface,
    '--nb-paper-background-pressed': surfacePressed,

    '--nb-button-background-primary': primary,
    '--nb-button-background-secondary': secondary,
    '--nb-button-background-pressed': surfacePressed,
    '--nb-button-text-color-default': text,
    '--nb-button-text-color-primary': getContrastInk(primary),
    '--nb-clickable-outline-500': text,

    '--nb-input-color-focused': primary,
    '--nb-input-color-error': secondary,
    '--nb-input-background-color-focused': `rgb(${pr} ${pg} ${pb} / 0.14)`,
    '--nb-input-label-text-color-secondary': mutedText,
    '--nb-input-label-text-color-placeholder': placeholderText,

    '--nb-border-radius-default': `${r}px`,
    '--nb-button-border-radius-xs-default': `${rSm}px`,
    '--nb-button-border-radius-md-lg-default': `${rMdLg}px`,
    '--nb-button-border-radius-xs-big': `${Math.max(12, r * 2 + 4)}px`,
    '--nb-button-border-radius-md-big': `${Math.max(16, r * 2 + 12)}px`,
    '--nb-button-border-radius-lg-big': `${Math.max(20, r * 2 + 20)}px`,
    '--nb-paper-border-radius-md': `${Math.max(8, r * 3)}px`,
    '--nb-paper-border-radius-big': `${Math.max(12, r * 5)}px`,
    '--nb-scoop-base-r': String(scoopR),

    ...FONT_DECLARATIONS[fontPairing],
    ...DENSITY_DECLARATIONS[density],
  };
};

export const buildCustomThemeCss = (config: CustomThemeConfig): string => {
  const vars = buildCustomThemeVars(config);
  const declarations = Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join('\n');

  return `/* ${config.name} — Generated by Nebula Theme Creator */\n/* Import this file AFTER 'nebula-ds-react-library/style' */\n:root,\n[data-nb-theme='light'],\n[data-nb-theme='dark'],\n[data-nb-theme][data-nb-style] {\n${declarations}\n}\n`;
};

export const applyCustomTheme = (config: CustomThemeConfig): void => {
  if (typeof document === 'undefined') return;
  let styleEl = document.getElementById(CUSTOM_THEME_STYLE_ID) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = CUSTOM_THEME_STYLE_ID;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = buildCustomThemeCss(config);
  window.dispatchEvent(new CustomEvent('nb-custom-theme-change'));
};

export const removeCustomTheme = (): void => {
  if (typeof document === 'undefined') return;
  const styleEl = document.getElementById(CUSTOM_THEME_STYLE_ID);
  if (styleEl) {
    styleEl.remove();
  }
  window.dispatchEvent(new CustomEvent('nb-custom-theme-change'));
};

export const saveCustomThemeToSession = (config: CustomThemeConfig): void => {
  try {
    window.sessionStorage.setItem(CUSTOM_THEME_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
};

export const loadCustomThemeFromSession = (): CustomThemeConfig | null => {
  try {
    const raw = window.sessionStorage.getItem(CUSTOM_THEME_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CustomThemeConfig>;
    if (!parsed || typeof parsed !== 'object' || !parsed.colors) return null;
    return {
      ...DEFAULT_CUSTOM_THEME,
      ...parsed,
      colors: {
        ...DEFAULT_CUSTOM_THEME.colors,
        ...parsed.colors,
      },
    };
  } catch {
    return null;
  }
};

export const clearCustomThemeFromSession = (): void => {
  try {
    window.sessionStorage.removeItem(CUSTOM_THEME_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
};
