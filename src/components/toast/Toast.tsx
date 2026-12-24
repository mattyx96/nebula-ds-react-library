import {
  Portal,
  normalizeProps,
  useMachine,
} from '@zag-js/react';
import * as toast from '@zag-js/toast';
import {XMarkIcon} from '@heroicons/react/24/solid';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {restoreNativeFocus} from '../../common/utils/restoreNativeFocus';
import {Button} from '../button/Button.tsx';
import {useTheme} from '../themeProvider/themeContext.ts';
import type {
  ToastPlacement,
  ToastType,
} from '../../variants/toast';
import {toastGroupVariants, toastVariants} from '../../variants/toast';
import {ToastContext} from './toastContext.ts';
import './Toast.css';

// Defensive: keep `HTMLElement.prototype.focus` readable in Storybook (see Menu).
restoreNativeFocus();

export type {Options as ToastOptions, Store as ToastStore} from '@zag-js/toast';
export type {ToastPlacement} from '../../variants/toast';

/* ------------------------------------------------------------------ */
/* Provider                                                             */
/* ------------------------------------------------------------------ */

export interface ToastProviderProps {
  children?: ReactNode;
  /** Where the toasts appear on screen. @default 'bottom-end' */
  placement?: ToastPlacement;
  /** Maximum number of visible toasts (the rest are queued). @default 24 */
  max?: number;
  /** Whether to overlap sibling toasts (compact) or stack them. @default false */
  overlap?: boolean;
  /** Gap between stacked toasts. @default 16 */
  gap?: number;
  /** Viewport offsets, e.g. '1rem' or `{top, bottom, left, right}`. @default '1rem' */
  offsets?: string | Record<'left' | 'right' | 'bottom' | 'top', string>;
  /** Extra time a dismissing toast stays mounted (exit transition ms). @default 200 */
  removeDelay?: number;
  /** Default visible duration per toast (ms). Overridden by the per-toast `duration`. */
  duration?: number;
  /** Whether to pause the auto-dismiss timer when the page is idle. @default false */
  pauseOnPageIdle?: boolean;
  className?: string;
}

/**
 * Wraps your app and mounts the toast viewport (rendered through a Portal).
 * Exposes the toast store to `useToast()`.
 */
export const ToastProvider = (props: ToastProviderProps) => {
  const {
    children,
    placement = 'bottom-end',
    max,
    overlap,
    gap,
    offsets,
    removeDelay,
    duration,
    pauseOnPageIdle,
    className,
  } = props;

  const [store] = useState(() =>
    toast.createStore({
      placement,
      max,
      overlap,
      gap,
      offsets,
      removeDelay,
      duration,
      pauseOnPageIdle,
    })
  );

  return (
    <ToastContext.Provider value={store}>
      {children}
      <Toaster store={store} placement={placement} className={className} />
    </ToastContext.Provider>
  );
};

/* ------------------------------------------------------------------ */
/* Standalone viewport (Toaster)                                        */
/* ------------------------------------------------------------------ */

export interface ToasterProps {
  /** The toast store whose toasts should be rendered. */
  store: toast.Store;
  /** Where the toasts appear on screen. @default 'bottom-end' */
  placement?: ToastPlacement;
  className?: string;
}

/**
 * Standalone toast viewport. Mount it once (rendered through a Portal) and
 * drive it from any store: `createToastStore()` + `store.success({...})`.
 */
export const Toaster = (props: ToasterProps) => {
  const {store, placement, className} = props;

  const {theme, stylePreset} = useTheme();

  const service = useMachine(toast.group.machine, {
    id: useId(),
    store,
  });
  const api = toast.group.connect(service, normalizeProps);

  return (
    <Portal>
      <div
        data-nb-theme={theme}
        data-nb-style={stylePreset}
        {...api.getGroupProps()}
        className={clsxMerge(toastGroupVariants({placement}), className)}
      >
        {api.getToasts().map((item, index) => (
          <ToastItem key={item.id} toast={item} parent={service} index={index} />
        ))}
      </div>
    </Portal>
  );
};

/* ------------------------------------------------------------------ */
/* Single toast item — Minimal LCARS Elbow                             */
/* ------------------------------------------------------------------ */

type ToastItemProps = {
  toast: toast.Props;
  parent: toast.GroupService;
  index: number;
  className?: string;
};

const ToastItem = (props: ToastItemProps) => {
  const {toast: item, parent, index, className} = props;
  const {playSound} = useTheme();
  const playedRef = useRef(false);

  const service = useMachine(toast.machine, {
    ...item,
    parent,
    index,
  });
  const api = toast.connect(service, normalizeProps);

  const type = (api.type ?? 'info') as ToastType;
  const hasControls = Boolean(item.action) || api.closable;

  useEffect(() => {
    if (playedRef.current) return;
    playedRef.current = true;
    if (type === 'success' || type === 'error' || type === 'warning' || type === 'info') {
      playSound(type);
    }
  }, [playSound, type]);

  return (
    <div
      {...api.getRootProps()}
      className={clsxMerge(toastVariants({type}), className)}
    >
      <div className="nb-toast__top" aria-hidden="true">
        <svg
          className="nb-toast__corner"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path d="M0 20 A20 20 0 0 1 20 0 L20 8 A12 12 0 0 0 8 20 Z" />
        </svg>
        <div className="nb-toast__bar" />
      </div>

      <div className="nb-toast__lower">
        <div className="nb-toast__spine" aria-hidden="true" />

        <div className="nb-toast__body">
          <div className="nb-toast__copy">
            {Boolean(api.title) && (
              <h3 {...api.getTitleProps()} className="nb-toast__title">
                {api.title}
              </h3>
            )}
            {Boolean(api.description) && (
              <p {...api.getDescriptionProps()} className="nb-toast__description">
                {api.description}
              </p>
            )}
          </div>

          {hasControls && (
            <div className="nb-toast__controls">
              {Boolean(item.action) && (
                <Button
                  {...api.getActionTriggerProps()}
                  size="S"
                  variant="standard"
                  rounded="R"
                  text={item.action?.label}
                />
              )}
              {api.closable && (
                <button
                  {...api.getCloseTriggerProps()}
                  type="button"
                  className="nb-toast__close"
                  aria-label="Dismiss"
                >
                  <XMarkIcon width={14} height={14} aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
