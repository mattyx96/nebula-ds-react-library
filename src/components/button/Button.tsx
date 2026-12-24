import React, {type ComponentPropsWithRef, type ReactNode} from 'react';
import {ChevronDownIcon} from '@heroicons/react/24/solid';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {Icon} from '../icon/Icon.tsx';
import {Menu, type MenuProps} from '../menu/Menu.tsx';
import {Tooltip, type TooltipPlacement} from '../tooltip/Tooltip.tsx';
import {useSound} from '../themeProvider/themeContext.ts';
import {buttonVariants} from '../../variants';
import {ButtonVariants} from '../../variants/button';
import './Button.css';

type ButtonElementProps = ComponentPropsWithRef<'button'>;

/**
 * Menu configuration accepted by `<Button menu={...} />` and
 * `<IconButton menu={...} />` so any Nebula button can act as a responsive
 * dropdown/sheet menu trigger while retaining every Button variant, size,
 * rounded corner, icon, and disabled state.
 */
export type ButtonMenuConfig = Pick<
  MenuProps,
  | 'items'
  | 'onSelect'
  | 'onOpenChange'
  | 'open'
  | 'defaultOpen'
  | 'closeOnSelect'
  | 'align'
  | 'positioning'
  | 'outline'
  | 'mode'
  | 'breakpoint'
  | 'title'
  | 'description'
  | 'ariaLabel'
  | 'typeahead'
  | 'loopFocus'
  | 'contentClassName'
  | 'itemClassName'
> & {
  /** Custom indicator icon (defaults to a chevron; pass `null` to hide). */
  indicator?: React.ReactNode | null;
};

interface ButtonPropsBase
  extends ButtonElementProps,
    ButtonVariants {
}

export interface ButtonWithTextProps extends ButtonPropsBase {
  /** Icon rendered before the label, wrapped in `<Icon>` (sized by `size`). */
  leftIcon?: React.ReactNode;
  /** Icon rendered after the label, wrapped in `<Icon>` (sized by `size`). */
  rightIcon?: React.ReactNode;
  /**
   * Label text. Prefer `children` for anything richer than a plain string;
   * `text` and `children` are **both** rendered when both are passed
   * (order: `leftIcon`, `text`, `children`, `rightIcon`).
   */
  text?: string;
  /**
   * Optional tooltip readout shown on hover or keyboard focus.
   * Non-breaking: omit when the button label is already self-explanatory.
   */
  tooltip?: ReactNode;
  /** Placement of the tooltip relative to the button (defaults to `'top'`). */
  tooltipPlacement?: TooltipPlacement;
  /**
   * Turns this button into a responsive `Menu` trigger (dropdown on desktop,
   * bottom `Sheet` on mobile) while keeping all Button variants, sizes, and
   * rounded corners.
   */
  menu?: ButtonMenuConfig;
}

export type ButtonProps = ButtonWithTextProps;

/**
 * The Nebula action button.
 *
 * Variant semantics (names are fixed — see docs/DESIGN_LANGUAGE.md):
 * `filled` is the single primary action per view/panel; `standard` is for
 * secondary actions and groups; `outlined` for tertiary emphasis; `text`
 * for inline/quiet actions.
 *
 * Pass `menu={{ items, onSelect }}` to turn any Button variant into a full
 * responsive dropdown/sheet menu trigger.
 */
export const Button = (props: ButtonProps) => {
  const {
    leftIcon,
    rightIcon,
    text,
    children,
    tooltip,
    tooltipPlacement = 'top',
    menu,
    className,
    size,
    variant,
    rounded,
    disabled,
    onClick,
    ...rest
  } = props;

  const {play} = useSound();

  const wrapTooltip = (node: React.ReactElement) =>
    tooltip ? (
      <Tooltip content={tooltip} placement={tooltipPlacement}>
        {node}
      </Tooltip>
    ) : (
      node
    );

  if (menu) {
    const {indicator, ...menuRest} = menu;
    const resolvedIndicator =
      indicator === null
        ? undefined
        : indicator ?? <ChevronDownIcon width={16} height={16}/>;

    return wrapTooltip(
      <Menu
        {...menuRest}
        size={size ?? undefined}
        variant={variant ?? undefined}
        rounded={rounded ?? undefined}
        disabled={disabled}
        leftIcon={leftIcon}
        rightIcon={rightIcon}
        text={text}
        trigger={children}
        indicator={resolvedIndicator}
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
        className
      )}
      type="button"
      disabled={disabled}
      onClick={(event) => {
        if (!disabled) {
          play(variant === 'filled' ? 'clickPrimary' : 'click');
        }
        onClick?.(event);
      }}
      {...rest}
    >
      {Boolean(leftIcon) && <Icon size={size}>{leftIcon}</Icon>}
      {Boolean(text) && text}
      {Boolean(children) && children}
      {Boolean(rightIcon) && <Icon size={size}>{rightIcon}</Icon>}
    </button>
  );
};
