import {createContext, useContext} from 'react';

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
};

const defaultContext: ThemeContextValue = {
  theme: 'light',
  setTheme: () => {},
  themes,
  stylePreset: 'gemini-orbital',
  setStylePreset: () => {},
  stylePresets,
  target: 'subtree',
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export const useTheme = (): ThemeContextValue =>
  useContext(ThemeContext) ?? defaultContext;
