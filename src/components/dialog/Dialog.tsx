import {useId, type ComponentPropsWithRef, type ReactNode} from 'react';
import * as dialog from '@zag-js/dialog';
import {normalizeProps, Portal, useMachine} from '@zag-js/react';
import {XMarkIcon} from '@heroicons/react/24/solid';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {restoreNativeFocus} from '../../common/utils/restoreNativeFocus';
import {Icon} from '../icon/Icon.tsx';
import {IconButton} from '../button/IconButton.tsx';
import {Panel, type PanelProps, type PanelTitlePlacement} from '../panel/Panel.tsx';
import {useTheme} from '../themeProvider/themeContext.ts';
import {buttonVariants} from '../../variants';
import {
  type MenuRounded,
  type MenuSize,
  type MenuVariant,
} from '../../variants/menu';
import './Dialog.css';

// Defensive: keep `HTMLElement.prototype.focus` readable in Storybook (see Menu).
restoreNativeFocus();

export interface DialogProps extends ComponentPropsWithRef<'div'> {
  /** Custom trigger content (replaces `text`). */
  trigger?: ReactNode;
  /** The trigger button label. */
  text?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  /** The dialog title (labelled by the dialog). */
  title?: string;
  /** Where the dialog title sits relative to the sculpted hull (`'inside'` by default). */
  titlePlacement?: PanelTitlePlacement;
  /** Optional description rendered under the title. */
  description?: string;
  /** Content rendered inside the dialog body. */
  children?: ReactNode;
  /** Optional action buttons docked into the bottom-right sculpted footer bay. */
  footerActions?: ReactNode;
  /** Emphasize the sculpted hull border in `--nb-primary-500` (defaults to `false`). */
  accentBorder?: boolean;
  /** Sculpted hull outline weight (defaults to `'200'`). */
  outline?: PanelProps['outline'];
  /** Optional explicit hull corner radius in px (defaults to the active style preset). */
  cornerRadius?: number;
  size?: MenuSize;
  variant?: MenuVariant;
  rounded?: MenuRounded;
  /** The controlled open state of the dialog. */
  open?: boolean;
  /** The initial open state of the dialog. */
  defaultOpen?: boolean;
  /** Called when the dialog opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Whether the dialog is modal (blocks interaction behind it). */
  modal?: boolean;
  /** Whether pressing Escape closes the dialog. */
  closeOnEscape?: boolean;
  /** Whether clicking outside closes the dialog. */
  closeOnInteractOutside?: boolean;
  /** The dialog role. Use `alertdialog` for urgent actions. */
  role?: 'dialog' | 'alertdialog';
  triggerClassName?: string;
  contentClassName?: string;
  titleClassName?: string;
}

/**
 * Nebula Dialog — powered by `@zag-js/dialog`, rendered inside a sculpted
 * `Panel` hull over a frosted, center-luminous backdrop veil.
 */
export const Dialog = (props: DialogProps) => {
  const {
    trigger,
    text,
    leftIcon,
    rightIcon,
    title,
    titlePlacement = 'inside',
    description,
    children,
    footerActions,
    accentBorder = false,
    outline = '200',
    cornerRadius,
    size,
    variant,
    rounded,
    open,
    defaultOpen,
    onOpenChange,
    modal = true,
    closeOnEscape = true,
    closeOnInteractOutside = true,
    role,
    className,
    triggerClassName,
    contentClassName,
    titleClassName,
    ...rest
  } = props;

  const {theme, stylePreset, playSound} = useTheme();

  const service = useMachine(dialog.machine, {
    id: useId(),
    open,
    defaultOpen,
    modal,
    closeOnEscape,
    closeOnInteractOutside,
    role,
    onOpenChange: (details) => {
      playSound(details.open ? 'open' : 'close');
      onOpenChange?.(details.open);
    },
  });

  const api = dialog.connect(service, normalizeProps);
  const hasTrigger = Boolean(trigger || text || leftIcon || rightIcon);

  return (
    <div className={clsxMerge('nb-dialog', className)} {...rest}>
      {hasTrigger && (
        <button
          {...api.getTriggerProps()}
          className={clsxMerge(
            buttonVariants({size, variant, rounded}),
            'nb-dialog__trigger',
            triggerClassName
          )}
        >
          {Boolean(leftIcon) && <Icon size={size}>{leftIcon}</Icon>}
          {Boolean(text) && text}
          {Boolean(trigger) && trigger}
          {Boolean(rightIcon) && <Icon size={size}>{rightIcon}</Icon>}
        </button>
      )}
      {api.open && (
        <Portal>
          <div
            data-nb-theme={theme}
            data-nb-style={stylePreset}
            {...api.getBackdropProps()}
            className="nb-dialog__backdrop"
          />
          <div
            data-nb-theme={theme}
            data-nb-style={stylePreset}
            {...api.getPositionerProps()}
            className="nb-dialog__positioner"
          >
            <div
              {...api.getContentProps()}
              className={clsxMerge('nb-dialog__content', contentClassName)}
            >
              <Panel
                surface="elevated"
                size="M"
                outline={outline}
                title={
                  title ? (
                    <h2
                      {...api.getTitleProps()}
                      className={clsxMerge('nb-dialog__title', titleClassName)}
                    >
                      {title}
                    </h2>
                  ) : undefined
                }
                titlePlacement={titlePlacement}
                accentBorder={accentBorder}
                cornerRadius={cornerRadius}
                headerActions={
                  <IconButton
                    {...api.getCloseTriggerProps()}
                    size="S"
                    variant="standard"
                    rounded="R"
                    icon={<XMarkIcon/>}
                    className="nb-dialog__close"
                    aria-label="Close"
                  />
                }
                footerActions={footerActions}
              >
                <div className="nb-dialog__body">
                  {Boolean(description) && (
                    <p {...api.getDescriptionProps()} className="nb-dialog__description">
                      {description}
                    </p>
                  )}
                  {children}
                </div>
              </Panel>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
};
