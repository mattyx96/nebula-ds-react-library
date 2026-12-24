import React, {type ComponentPropsWithRef, type ReactNode} from 'react';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {
  buttonIconIconVariants,
  iconButtonVariantsExtendsButton,
} from '../../variants/button/iconButtonVariants.ts';
import {buttonVariants} from '../../variants';
import {ButtonVariants, IconButtonVariants} from '../../variants/button';
import {Menu} from '../menu/Menu.tsx';
import {Tooltip, type TooltipPlacement} from '../tooltip/Tooltip.tsx';
import {useSound} from '../themeProvider/themeContext.ts';
import type {ButtonMenuConfig} from './Button.tsx';
import './IconButton.css';

type ButtonElementProps = ComponentPropsWithRef<'button'>;

interface BaseIconButton extends ButtonElementProps {
  /** Icon content — required. Sized by the wrapper div (`size`). */
  icon: React.ReactNode;
  /**
   * Optional tooltip readout shown on hover or keyboard focus (retro-compatible).
   * When omitted (`undefined`), falls back to `aria-label`. Pass `null` to
   * explicitly suppress the tooltip.
   */
  tooltip?: ReactNode | null;
  /** Placement of the tooltip relative to the button (defaults to `'top'`). */
  tooltipPlacement?: TooltipPlacement;
  /**
   * Turns this IconButton into a responsive `Menu` trigger (dropdown on
   * desktop, bottom `Sheet` on mobile) while preserving IconButton sizing,
   * variants, and rounded optical centering.
   */
  menu?: ButtonMenuConfig;
}

export type IconButtonProps = (BaseIconButton & IconButtonVariants) & ButtonVariants;

/**
 * Icon-only button. Same `variant`/`size`/`rounded` vocabulary as `Button`.
 * The icon is centered in a size-specific wrapper; give the button an
 * accessible name via `aria-label` or a string `tooltip` (icons carry none
 * by themselves).
 * Pass `menu={{ items, onSelect }}` to attach a responsive dropdown/sheet menu.
 */
export const IconButton = (props: IconButtonProps) => {
  const {
    icon,
    tooltip,
    tooltipPlacement = 'top',
    menu,
    className,
    size,
    variant,
    rounded,
    disabled,
    onClick,
    'aria-label': ariaLabel,
    ...rest
  } = props;

  const {play} = useSound();

  const resolvedAriaLabel =
    ariaLabel ?? (typeof tooltip === 'string' ? tooltip : undefined);
  const resolvedTooltip = tooltip === undefined ? ariaLabel : tooltip;

  const wrapTooltip = (node: React.ReactElement) =>
    resolvedTooltip ? (
      <Tooltip content={resolvedTooltip} placement={tooltipPlacement}>
        {node}
      </Tooltip>
    ) : (
      node
    );

  if (menu) {
    const {indicator: _ignored, ...menuRest} = menu;
    void _ignored;
    return wrapTooltip(
      <Menu
        {...menuRest}
        size={size ?? undefined}
        variant={variant ?? undefined}
        rounded={rounded ?? undefined}
        disabled={disabled}
        icon={icon}
        iconOnly
        triggerAriaLabel={resolvedAriaLabel}
        triggerClassName={className}
      />
    );
  }

  return wrapTooltip(
    <button
      className={clsxMerge(
        buttonVariants({
          size,
          rounded,
          variant,
        }),
        iconButtonVariantsExtendsButton({
          size,
        }),
        className
      )}
      type="button"
      disabled={disabled}
      aria-label={resolvedAriaLabel}
      onClick={(event) => {
        if (!disabled) {
          play(variant === 'filled' ? 'clickPrimary' : 'click');
        }
        onClick?.(event);
      }}
      {...rest}
    >
      <div
        className={clsxMerge(
          buttonIconIconVariants({size, rounded})
        )}
      >
        {icon}
      </div>
    </button>
  );
};
