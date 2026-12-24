import {useId, type ComponentPropsWithRef, type ReactNode} from 'react';
import * as checkbox from '@zag-js/checkbox';
import {normalizeProps, useMachine} from '@zag-js/react';
import {CheckIcon, MinusIcon} from '@heroicons/react/24/solid';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {restoreNativeFocus} from '../../common/utils/restoreNativeFocus';
import {useSound} from '../themeProvider/themeContext.ts';
import type {CheckboxSize} from '../../variants/checkbox';
import {checkboxVariants} from '../../variants/checkbox';
import './Checkbox.css';

restoreNativeFocus();

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'label'>, 'onChange' | 'defaultChecked'> {
  /** Label rendered next to the checkbox. */
  label?: string;
  /** Custom content for the label slot (replaces `label`). */
  labelContent?: ReactNode;
  /** The controlled checked state (`true`, `false` or `"indeterminate"`). */
  checked?: boolean | 'indeterminate';
  /** The initial checked state. */
  defaultChecked?: boolean | 'indeterminate';
  /** Called when the checked state changes. */
  onCheckedChange?: (checked: boolean | 'indeterminate') => void;
  /** The `name` attribute of the hidden input (for forms). */
  name?: string;
  /** The submitted form value when checked. */
  value?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  readOnly?: boolean;
  size?: CheckboxSize;
  className?: string;
  labelClassName?: string;
}

/**
 * Nebula Checkbox — built on `@zag-js/checkbox` with molded ceramic hardware
 * styling (recessed bezel framing an inset borderless ceramic cap).
 */
export const Checkbox = (props: CheckboxProps) => {
  const {
    label,
    labelContent,
    checked,
    defaultChecked,
    onCheckedChange,
    name,
    value,
    disabled,
    invalid,
    required,
    readOnly,
    size,
    className,
    labelClassName,
  } = props;

  const {play} = useSound();

  const service = useMachine(checkbox.machine, {
    id: useId(),
    checked,
    defaultChecked,
    name,
    value,
    disabled,
    invalid,
    required,
    readOnly,
    onCheckedChange: (details) => {
      play(details.checked ? 'switchOn' : 'switchOff');
      onCheckedChange?.(details.checked);
    },
  });

  const api = checkbox.connect(service, normalizeProps);

  const indeterminate = api.indeterminate;

  return (
    <label
      {...api.getRootProps()}
      className={clsxMerge('nb-checkbox__root', className)}
    >
      <span {...api.getControlProps()} className={clsxMerge(checkboxVariants({size}))}>
        <span className="nb-checkbox__cap">
          {api.checked && (
            <span {...api.getIndicatorProps()} className="nb-checkbox__indicator">
              <CheckIcon aria-hidden="true" />
            </span>
          )}
          {indeterminate && !api.checked && (
            <span {...api.getIndicatorProps()} className="nb-checkbox__indicator">
              <MinusIcon aria-hidden="true" />
            </span>
          )}
        </span>
      </span>
      {(label || labelContent) && (
        <span {...api.getLabelProps()} className={clsxMerge('nb-checkbox__label', labelClassName)}>
          {labelContent ?? label}
        </span>
      )}
      <input {...api.getHiddenInputProps()} />
    </label>
  );
};
