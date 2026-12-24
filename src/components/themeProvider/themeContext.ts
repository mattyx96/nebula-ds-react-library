import {createContext, useContext} from 'react';
import {
  playSoundCue,
  soundThemes,
  type SoundConfig,
  type SoundCue,
  type SoundTheme,
} from '../../common/sound/soundEngine';

export {soundThemes};
export type {SoundConfig, SoundCue, SoundTheme};

export const themes = ['light', 'dark'] as const;

export type Theme = (typeof themes)[number];

export const stylePresets = [
  'apollo-ceramic',
  'bauhaus-74',
  'gemini-orbital',
  'classic',
] as const;

export type StylePreset = (typeof stylePresets)[number];

export type ThemeTarget = 'subtree' | 'document';

export type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  themes: readonly Theme[];
  stylePreset: StylePreset;
  setStylePreset: (preset: StylePreset) => void;
  stylePresets: readonly StylePreset[];
  target: ThemeTarget;
  /** Whether tactile hardware sound effects are enabled (defaults to `true`). */
  soundEnabled: boolean;
  /** Updates sound enabled state at runtime. */
  setSoundEnabled: (enabled: boolean) => void;
  /** Master sound volume (`0`–`1`, defaults to `0.35`). */
  soundVolume: number;
  /** Updates sound volume at runtime. */
  setSoundVolume: (volume: number) => void;
  /** Active sound theme (`'orbital' | 'nasapunk' | 'lcars' | 'terminal'`). */
  soundTheme: SoundTheme;
  /** Updates active sound theme at runtime. */
  setSoundTheme: (theme: SoundTheme) => void;
  /** Plays a sound cue when `soundEnabled` is true. */
  playSound: (cue: SoundCue) => void;
};

const defaultContext: ThemeContextValue = {
  theme: 'light',
  setTheme: () => {},
  themes,
  stylePreset: 'gemini-orbital',
  setStylePreset: () => {},
  stylePresets,
  target: 'subtree',
  soundEnabled: true,
  setSoundEnabled: () => {},
  soundVolume: 0.35,
  setSoundVolume: () => {},
  soundTheme: 'orbital',
  setSoundTheme: () => {},
  playSound: () => {},
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export const useTheme = (): ThemeContextValue =>
  useContext(ThemeContext) ?? defaultContext;

/**
 * Accesses Nebula's opt-in tactile hardware sound controls configured on
 * `<ThemeProvider sound={...} />`. Safe to call outside a provider (no-ops).
 */
export const useSound = () => {
  const ctx = useTheme();
  return {
    enabled: ctx.soundEnabled,
    setEnabled: ctx.setSoundEnabled,
    volume: ctx.soundVolume,
    setVolume: ctx.setSoundVolume,
    theme: ctx.soundTheme,
    setTheme: ctx.setSoundTheme,
    themes: soundThemes,
    play: ctx.playSound,
    playImmediate: playSoundCue,
  };
};
