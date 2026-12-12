import React, {type ComponentPropsWithRef} from 'react';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {
  buttonIconIconVariants,
  iconButtonVariantsExtendsButton,
} from '../../variants/button/iconButtonVariants.ts';
import {buttonVariants} from '../../variants';
import {ButtonVariants, IconButtonVariants} from '../../variants/button';
import {Menu} from '../menu/Menu.tsx';
import type {ButtonMenuConfig} from './Button.tsx';
import './IconButton.css';

type ButtonElementProps = ComponentPropsWithRef<'button'>;

interface BaseIconButton extends ButtonElementProps {
  /** Icon content — required. Sized by the wrapper div (`size`). */
  icon: React.ReactNode;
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
 * accessible name via `aria-label` (icons carry none by themselves).
 * Pass `menu={{ items, onSelect }}` to attach a responsive dropdown/sheet menu.
 */
export const IconButton = (props: IconButtonProps) => {
  const {icon, menu, className, size, variant, rounded, disabled, 'aria-label': ariaLabel, ...rest} = props;

  if (menu) {
    const {indicator: _ignored, ...menuRest} = menu;
    void _ignored;
    return (
      <Menu
        {...menuRest}
        size={size ?? undefined}
        variant={variant ?? undefined}
        rounded={rounded ?? undefined}
        disabled={disabled}
        icon={icon}
        iconOnly
        triggerAriaLabel={ariaLabel}
        triggerClassName={className}
      />
    );
  }

  return (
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
      aria-label={ariaLabel}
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
