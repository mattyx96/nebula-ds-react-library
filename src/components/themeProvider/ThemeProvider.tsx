import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {
  ThemeContext,
  stylePresets,
  themes,
  type StylePreset,
  type Theme,
} from './themeContext';

import './ThemeProvider.css';

export type ThemeProviderTarget = 'subtree' | 'document';

export type ThemeProviderProps = {
  /** Active color theme (defaults to `'light'`). Controlled prop; also seeds internal state. */
  theme?: Theme;
  /**
   * Active Nebula style preset (defaults to `'apollo-ceramic'`).
   * Built-in presets: `'apollo-ceramic'`, `'bauhaus-74'`, `'gemini-orbital'`, `'classic'`.
   */
  stylePreset?: StylePreset;
  /**
   * Where `data-nb-theme` and `data-nb-style` land.
   *
   * - `'subtree'` (default): on a wrapper `<div>`. Themes the subtree only —
   *   use for themed islands or side-by-side comparisons inside a page.
   * - `'document'`: on `<html>`, applied before paint. Themes the whole
   *   document, portalled overlays included — the mode for whole-page apps.
   */
  target?: ThemeProviderTarget;
  className?: string;
  children?: ReactNode;
};

export const ThemeProvider = (props: ThemeProviderProps) => {
  const {
    theme = 'light',
    stylePreset = 'apollo-ceramic',
    target = 'subtree',
    className,
    children,
  } = props;
  const [current, setCurrent] = useState<Theme>(theme);
  const [currentStyle, setCurrentStyle] = useState<StylePreset>(stylePreset);

  useEffect(() => {
    setCurrent(theme);
  }, [theme]);

  useEffect(() => {
    setCurrentStyle(stylePreset);
  }, [stylePreset]);

  useLayoutEffect(() => {
    if (target !== 'document') return;
    const root = document.documentElement;
    root.setAttribute('data-nb-theme', current);
    root.setAttribute('data-nb-style', currentStyle);
    return () => {
      root.removeAttribute('data-nb-theme');
      root.removeAttribute('data-nb-style');
    };
  }, [current, currentStyle, target]);

  const setTheme = useCallback((next: Theme) => {
    setCurrent(next);
  }, []);

  const setStylePreset = useCallback((next: StylePreset) => {
    setCurrentStyle(next);
  }, []);

  const value = useMemo(
    () => ({
      theme: current,
      setTheme,
      themes,
      stylePreset: currentStyle,
      setStylePreset,
      stylePresets,
      target,
    }),
    [current, setTheme, currentStyle, setStylePreset, target]
  );

  if (target === 'document') {
    return (
      <ThemeContext.Provider value={value}>
        {children}
      </ThemeContext.Provider>
    );
  }

  return (
    <ThemeContext.Provider value={value}>
      <div
        data-nb-theme={current}
        data-nb-style={currentStyle}
        className={clsxMerge('nb-theme-provider', className)}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
};
