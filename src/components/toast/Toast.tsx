import {
  Portal,
  normalizeProps,
  useMachine,
} from '@zag-js/react';
import * as toast from '@zag-js/toast';
import {
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  XCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/solid';
import {
  useId,
  useState,
  type ReactNode,
} from 'react';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {restoreNativeFocus} from '../../common/utils/restoreNativeFocus';
import {IconButton} from '../button/IconButton.tsx';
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
/* Single toast item — LCARS two-segment orbital capsule + IconButton   */
/* ------------------------------------------------------------------ */

const toastTypeIcons: Record<ToastType, ReactNode> = {
  info: <InformationCircleIcon width={18} height={18} />,
  success: <CheckCircleIcon width={18} height={18} />,
  error: <XCircleIcon width={18} height={18} />,
  warning: <ExclamationTriangleIcon width={18} height={18} />,
  loading: <ArrowPathIcon width={18} height={18} />,
};

type ToastItemProps = {
  toast: toast.Props;
  parent: toast.GroupService;
  index: number;
  className?: string;
};

const ToastItem = (props: ToastItemProps) => {
  const {toast: item, parent, index, className} = props;

  const service = useMachine(toast.machine, {
    ...item,
    parent,
    index,
  });
  const api = toast.connect(service, normalizeProps);

  const type = (api.type ?? 'info') as ToastType;
  const durationMs =
    typeof item.duration === 'number' && Number.isFinite(item.duration) && item.duration > 0
      ? item.duration
      : 6000;

  return (
    <div
      {...api.getRootProps()}
      className={clsxMerge(toastVariants({type}), className)}
    >
      <div
        className={clsxMerge(
          'nb-toast__capsule',
          !api.closable && 'nb-toast__capsule--solo'
        )}
      >
        <div className="nb-toast__orbit" aria-hidden="true">
          <svg width="36" height="36" viewBox="0 0 36 36">
            <circle className="nb-toast__ring-bg" cx="18" cy="18" r="15" strokeWidth="2" />
            <circle
              className="nb-toast__ring-fg"
              cx="18"
              cy="18"
              r="15"
              strokeWidth="2.5"
              strokeDasharray="94.25"
              style={
                type === 'loading'
                  ? undefined
                  : {animationDuration: `${durationMs}ms`}
              }
            />
          </svg>
          <span className="nb-toast__icon">{toastTypeIcons[type]}</span>
        </div>

        <div className="nb-toast__body">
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
          {Boolean(item.action) && (
            <button {...api.getActionTriggerProps()} className="nb-toast__action">
              {item.action?.label}
            </button>
          )}
        </div>
      </div>

      {api.closable && (
        <IconButton
          {...api.getCloseTriggerProps()}
          size="M"
          variant="standard"
          rounded="R"
          icon={<XMarkIcon />}
          className="nb-toast__close"
          aria-label="Dismiss"
        />
      )}
    </div>
  );
};
