import {forwardRef, useId, type ComponentPropsWithRef, type ReactNode} from 'react';
import {XMarkIcon} from '@heroicons/react/24/solid';
import {clsxMerge} from '../../common/utils/classNameUtils';
import type {InputRounded, InputSize, InputVariant} from '../../variants/input';
import {inputVariants} from '../../variants/input';
import './Input.css';

type InputElementProps = Omit<ComponentPropsWithRef<'input'>, 'size'>;

export interface InputProps extends InputElementProps {
  /** Label rendered above the input. */
  label?: string;
  /** Custom content for the label slot (replaces `label`). */
  labelContent?: ReactNode;
  /** Text shown as a helper/description under the input. */
  helperText?: string;
  /** Error messages rendered under the input. */
  errors?: string[];
  size?: InputSize;
  variant?: InputVariant;
  rounded?: InputRounded;
  /** Whether the input grows to fill its container width. */
  fullWidth?: boolean;
  /** Renders a required asterisk next to the label. */
  isRequired?: boolean;
  /**
   * Optional action button paired to the right in an LCARS two-segment stack
   * (e.g. `<Button size="M" variant="filled" rounded="R" text="Send" />`).
   * Automatically shapes the field well as a matching `rounded="L"` capsule.
   */
  action?: ReactNode;
  /** Show an inline clear (`×`) button inside a stacked input when `onClear` is provided and `value` is non-empty. */
  clearable?: boolean;
  /** Callback invoked when the inline clear button is clicked. */
  onClear?: () => void;
  className?: string;
  labelClassName?: string;
}

/**
 * Text input. Handles label, errors, helper text, design-system
 * variants/sizes/rounding, and optional LCARS stacked action pairing (`action`).
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      labelContent,
      helperText,
      errors,
      size,
      variant,
      rounded,
      fullWidth,
      isRequired,
      action,
      clearable,
      onClear,
      className,
      labelClassName,
      id,
      value,
      ...rest
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-message`;

    const isInvalid = Boolean(errors && errors.length > 0);
    const hasMessage = isInvalid || Boolean(helperText);
    const hasClear =
      Boolean(clearable && onClear) &&
      typeof value === 'string' &&
      value.length > 0 &&
      !rest.disabled;

    const useStackedShell = Boolean(action || clearable);

    return (
      <div
        className={clsxMerge(
          'nb-input__wrapper',
          (fullWidth || useStackedShell) && 'nb-input__wrapper--full',
          className
        )}
      >
        {(label || labelContent) && (
          <label htmlFor={inputId} className={clsxMerge('nb-input__label', labelClassName)}>
            {labelContent ?? (
              <>
                {label}
                {Boolean(isRequired) && (
                  <span className="nb-input__required" aria-hidden="true">
                    *
                  </span>
                )}
              </>
            )}
          </label>
        )}

        {useStackedShell ? (
          <div className="nb-input__stack">
            <div
              className={clsxMerge(
                'nb-input__well',
                !action && 'nb-input__well--solo',
                isInvalid && 'nb-input__well--invalid',
                rest.disabled && 'nb-input__well--disabled'
              )}
            >
              <input
                id={inputId}
                ref={ref}
                value={value}
                aria-invalid={isInvalid || undefined}
                aria-describedby={hasMessage ? messageId : undefined}
                className="nb-input__well-field"
                {...rest}
              />
              {hasClear && (
                <button
                  type="button"
                  className="nb-input__clear"
                  aria-label="Clear input"
                  onClick={onClear}
                >
                  <XMarkIcon width={14} height={14} aria-hidden="true"/>
                </button>
              )}
            </div>
            {action && <div className="nb-input__action">{action}</div>}
          </div>
        ) : (
          <input
            id={inputId}
            ref={ref}
            value={value}
            aria-invalid={isInvalid || undefined}
            aria-describedby={hasMessage ? messageId : undefined}
            className={clsxMerge(
              inputVariants({size, variant, rounded}),
              isInvalid && 'nb-input--invalid',
              rest.disabled && 'nb-input__field--disabled'
            )}
            {...rest}
          />
        )}

        {isInvalid ? (
          <span id={messageId} role="alert" aria-live="polite" className="nb-input__error">
            {errors?.map((e, i) => <span key={i}>{e}</span>)}
          </span>
        ) : (
          Boolean(helperText) && (
            <span id={messageId} className="nb-input__helper">
              {helperText}
            </span>
          )
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
