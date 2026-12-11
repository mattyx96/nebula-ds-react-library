import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {ThemeContext, themes, type Theme} from './themeContext';

import './ThemeProvider.css';

export type ThemeProviderTarget = 'subtree' | 'document';

export type ThemeProviderProps = {
  /** Active theme (defaults to light). Controlled prop; also seeds internal state. */
  theme?: Theme;
  /**
   * Where the `data-nb-theme` attribute lands.
   *
   * - `'subtree'` (default): on a wrapper `<div>`. Themes the subtree only —
   *   the page background and anything portalled to `document.body` (toasts,
   *   menus, dialogs) keep the `:root` light default. Use for themed islands
   *   or side-by-side comparisons inside a page.
   * - `'document'`: on `<html>`, applied before paint. Themes the whole
   *   document, portalled overlays included — the mode for whole-page apps.
   *   Mount once at the app root; a nested `'document'` provider is not
   *   supported (they would fight over one attribute). Subtree providers may
   *   still nest inside it (e.g. a light island in a dark app).
   *
   * In `'document'` mode no wrapper `<div>` is rendered, so `className` has
   * no effect.
   */
  target?: ThemeProviderTarget;
  className?: string;
  children?: ReactNode;
};

export const ThemeProvider = (props: ThemeProviderProps) => {
  const {theme = 'light', target = 'subtree', className, children} = props;
  const [current, setCurrent] = useState<Theme>(theme);

  useEffect(() => {
    setCurrent(theme);
  }, [theme]);

  // Document mode: reflect the theme on <html> before paint, so the page
  // background and anything portalled outside the React tree resolve the
  // same theme. The dark block is `:root[data-nb-theme="dark"]`, which
  // outranks the `:root` light default, and the light default applies
  // unchanged when the attribute is removed on unmount.
  useLayoutEffect(() => {
    if (target !== 'document') return;
    const root = document.documentElement;
    root.setAttribute('data-nb-theme', current);
    return () => root.removeAttribute('data-nb-theme');
  }, [current, target]);

  const setTheme = useCallback((next: Theme) => {
    setCurrent(next);
  }, []);

  const value = useMemo(
    () => ({theme: current, setTheme, themes}),
    [current, setTheme]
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
        className={clsxMerge('nb-theme-provider', className)}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
};
