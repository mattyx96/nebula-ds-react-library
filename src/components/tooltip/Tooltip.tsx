import {
  cloneElement,
  isValidElement,
  useId,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import * as tooltip from '@zag-js/tooltip';
import type {PositioningOptions} from '@zag-js/tooltip';
import {normalizeProps, Portal, useMachine} from '@zag-js/react';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {restoreNativeFocus} from '../../common/utils/restoreNativeFocus';
import {useTheme} from '../themeProvider/themeContext.ts';
import './Tooltip.css';

// Zag's focus-visible tracking reads `HTMLElement.prototype.focus`, which
// Storybook's instrumenter turns into an accessor (throws "Illegal invocation").
// Normalize it before the machine's effects run.
restoreNativeFocus();

export type TooltipPlacement = PositioningOptions['placement'];

export interface TooltipProps {
  /** Trigger element that opens the tooltip on hover or keyboard focus. */
  children: ReactElement;
  /** Tooltip text or content. When falsy (`null`, `undefined`, `''`), renders `children` unwrapped. */
  content: ReactNode;
  /** Preferred placement relative to the trigger (defaults to `'top'`). */
  placement?: TooltipPlacement;
  /** Positioning options forwarded to Zag.js (overrides `placement` when set). */
  positioning?: PositioningOptions;
  /** Delay in milliseconds before opening on hover (defaults to `260`). */
  openDelay?: number;
  /** Delay in milliseconds before closing on pointer leave (defaults to `120`). */
  closeDelay?: number;
  /** Disables the tooltip without unmounting the trigger. */
  disabled?: boolean;
  /** Renders the tooltip arrow pointer (defaults to `true`). */
  showArrow?: boolean;
  /** Controlled open state. */
  open?: boolean;
  /** Called when the open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Extra class name applied to the tooltip content surface. */
  className?: string;
}

/**
 * Nebula Tooltip — Zag.js-backed clean-room readout that surfaces concise
 * guidance on hover or keyboard focus.
 *
 * Composes non-destructively with any single React element trigger by merging
 * Zag's trigger props onto it. For disabled buttons, wrap in a focusable/hoverable
 * span so pointer events still trigger the tooltip.
 */
export const Tooltip = (props: TooltipProps) => {
  const {
    children,
    content,
    placement = 'top',
    positioning,
    openDelay = 260,
    closeDelay = 120,
    disabled = false,
    showArrow = true,
    open,
    onOpenChange,
    className,
  } = props;

  const {theme, stylePreset} = useTheme();
  const id = useId();
  const hasContent = content !== null && content !== undefined && content !== '';
  const isDisabled = disabled || !hasContent;

  const service = useMachine(tooltip.machine, {
    id,
    disabled: isDisabled,
    openDelay,
    closeDelay,
    interactive: false,
    open,
    positioning: positioning ?? {placement, gutter: 8},
    onOpenChange: onOpenChange ? (details) => onOpenChange(details.open) : undefined,
  });

  const api = tooltip.connect(service, normalizeProps);

  if (!hasContent || !isValidElement(children)) {
    return children;
  }

  const triggerProps = api.getTriggerProps() as HTMLAttributes<HTMLElement>;
  const childProps = children.props as Record<string, unknown>;
  const childIsDisabled = Boolean(childProps.disabled);

  const mergeHandler = <E,>(
    zagHandler?: (event: E) => void,
    userHandler?: (event: E) => void
  ) => {
    if (!zagHandler) return userHandler;
    if (!userHandler) return zagHandler;
    return (event: E) => {
      zagHandler(event);
      userHandler(event);
    };
  };

  const triggerElement = childIsDisabled ? (
    <span className="nb-tooltip__disabled-anchor" {...triggerProps}>
      {children}
    </span>
  ) : (
    cloneElement(children as ReactElement<Record<string, unknown>>, {
      ...triggerProps,
      onPointerMove: mergeHandler(
        triggerProps.onPointerMove,
        childProps.onPointerMove as ((e: unknown) => void) | undefined
      ),
      onPointerLeave: mergeHandler(
        triggerProps.onPointerLeave,
        childProps.onPointerLeave as ((e: unknown) => void) | undefined
      ),
      onPointerDown: mergeHandler(
        triggerProps.onPointerDown,
        childProps.onPointerDown as ((e: unknown) => void) | undefined
      ),
      onFocus: mergeHandler(
        triggerProps.onFocus,
        childProps.onFocus as ((e: unknown) => void) | undefined
      ),
      onBlur: mergeHandler(
        triggerProps.onBlur,
        childProps.onBlur as ((e: unknown) => void) | undefined
      ),
      onClick: mergeHandler(
        triggerProps.onClick,
        childProps.onClick as ((e: unknown) => void) | undefined
      ),
      'aria-describedby': [
        childProps['aria-describedby'] as string | undefined,
        triggerProps['aria-describedby'],
      ]
        .filter(Boolean)
        .join(' ') || undefined,
    })
  );

  return (
    <>
      {triggerElement}
      {api.open && (
        <Portal>
          <div
            data-nb-theme={theme}
            data-nb-style={stylePreset}
            {...api.getPositionerProps()}
            className="nb-tooltip__positioner"
          >
            <div
              {...api.getContentProps()}
              className={clsxMerge('nb-tooltip', className)}
            >
              {showArrow && (
                <div {...api.getArrowProps()} className="nb-tooltip__arrow">
                  <div {...api.getArrowTipProps()} className="nb-tooltip__arrow-tip" />
                </div>
              )}
              <span className="nb-tooltip__content">{content}</span>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
};
