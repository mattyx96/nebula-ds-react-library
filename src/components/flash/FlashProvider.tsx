import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {useTheme} from '../themeProvider/themeContext';
import {
  FlashContext,
  type FlashColor,
  type FlashOptions,
} from './flashContext';
import './Flash.css';

export type {FlashColor, FlashOptions} from './flashContext';

export type FlashProviderTarget = 'auto' | 'subtree' | 'document';

export type FlashProviderProps = {
  children?: ReactNode;
  className?: string;
  /**
   * Where the active flash tone is applied:
   * - `'auto'` (default): mirrors `data-nb-flash` onto `<html>` when nested
   *   inside `<ThemeProvider target="document">` so the full viewport (`body`,
   *   sticky headers, scroll margins, and portalled overlays) flashes together;
   *   stays scoped to the `.nb-flash` wrapper in `'subtree'` mode (e.g. stories).
   * - `'document'`: always mirrors `data-nb-flash` onto `<html>`.
   * - `'subtree'`: always scopes the flash strictly to the `.nb-flash` wrapper.
   */
  target?: FlashProviderTarget;
};

type ActiveFlash = {
  color: FlashColor;
  on: boolean;
  seq: number;
};

/**
 * Wraps the app so any component can call
 * `useFlash().flash('error' | 'success', {repeats, duration})` and blink the
 * whole UI (page background, panels, buttons, inputs, tactile controls,
 * typography, and viewport perimeter) in that tone. The blink is the *feeling*
 * of the feedback; pair it with a `Toast` for the message.
 */
export const FlashProvider = (props: FlashProviderProps) => {
  const {children, className, target = 'auto'} = props;
  const {target: themeTarget, playSound} = useTheme();
  const [active, setActive] = useState<ActiveFlash | null>(null);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const mirrorDocument =
    target === 'document' || (target === 'auto' && themeTarget === 'document');

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => clearTimeout(timer));
  }, []);

  const activeColor = active?.on ? active.color : null;

  useLayoutEffect(() => {
    if (!mirrorDocument || typeof document === 'undefined') return;
    const root = document.documentElement;
    if (activeColor) {
      root.setAttribute('data-nb-flash', activeColor);
    } else {
      root.removeAttribute('data-nb-flash');
    }
    return () => {
      root.removeAttribute('data-nb-flash');
    };
  }, [activeColor, mirrorDocument]);

  const flash = useCallback((color: FlashColor, options?: FlashOptions) => {
    playSound(color === 'error' ? 'error' : 'success');
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const requestedRepeats = options?.repeats ?? 2;
    const requestedDuration = options?.duration ?? 100;
    const repeats = prefersReducedMotion ? 1 : requestedRepeats;
    const duration = prefersReducedMotion ? Math.max(320, requestedDuration) : requestedDuration;

    timers.current.forEach((timer) => clearTimeout(timer));
    timers.current = [];

    const seq = Date.now() + Math.random();
    // Number of on/off transitions to apply before returning to normal.
    // `repeats` full flashes = (repeats * 2 - 1) transitions.
    let remaining = Math.max(0, Math.floor(repeats)) * 2 - 1;

    setActive({color, on: true, seq});

    const tick = () => {
      timers.current.push(
        setTimeout(() => {
          setActive((prev) => (prev && prev.seq === seq ? {...prev, on: !prev.on} : prev));
          remaining -= 1;
          if (remaining > 0) {
            tick();
          } else {
            setActive((prev) => (prev && prev.seq === seq ? null : prev));
          }
        }, duration)
      );
    };

    tick();
  }, [playSound]);

  const tone = activeColor ? `nb-flash--${activeColor}` : undefined;

  return (
    <FlashContext.Provider value={{flash}}>
      <div className={clsxMerge('nb-flash', tone, className)}>
        {children}
      </div>
    </FlashContext.Provider>
  );
};
