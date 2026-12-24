import {useId, useState} from 'react';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {Text} from '../typography/Typography.tsx';
import {useSound} from '../themeProvider/themeContext.ts';
import './Switch.css';

export interface SwitchProps {
  /** Primary label rendered beside the detent rocker track. */
  label: string;
  /** Optional supporting description rendered under `label`. */
  description?: string;
  /** Controlled checked state. */
  checked?: boolean;
  /** Initial checked state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called whenever the user toggles the switch. */
  onCheckedChange?: (checked: boolean) => void;
  /** Label shown inside the track when on (defaults to `'ON'`). */
  onLabel?: string;
  /** Label shown inside the track when off (defaults to `'OFF'`). */
  offLabel?: string;
  /** Disables interaction. */
  disabled?: boolean;
  /** Optional extra CSS class on the root container. */
  className?: string;
}

/**
 * Braun / LCARS Detent Rocker Switch:
 * An asymmetric molded pill track with a ridged sliding detent thumb and
 * high-contrast `ON`/`OFF` state readout.
 */
export const Switch = (props: SwitchProps) => {
  const {
    label,
    description,
    checked,
    defaultChecked = false,
    onCheckedChange,
    onLabel = 'ON',
    offLabel = 'OFF',
    disabled = false,
    className,
  } = props;

  const [internal, setInternal] = useState(defaultChecked);
  const {play} = useSound();
  const isControlled = checked !== undefined;
  const isChecked = isControlled ? checked : internal;

  const switchId = useId();
  const labelId = useId();
  const descId = useId();

  const toggle = () => {
    if (disabled) return;
    const next = !isChecked;
    play(next ? 'switchOn' : 'switchOff');
    if (!isControlled) setInternal(next);
    onCheckedChange?.(next);
  };

  return (
    <div className={clsxMerge('nb-switch', disabled && 'nb-switch--disabled', className)}>
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={isChecked}
        aria-labelledby={labelId}
        aria-describedby={description ? descId : undefined}
        disabled={disabled}
        className={clsxMerge('nb-switch__track', isChecked && 'nb-switch__track--on')}
        onClick={toggle}
      >
        <span className="nb-switch__state" aria-hidden="true">
          {isChecked ? onLabel : offLabel}
        </span>
        <span className="nb-switch__thumb" aria-hidden="true">
          <span className="nb-switch__grip"/>
          <span className="nb-switch__grip"/>
          <span className="nb-switch__grip"/>
        </span>
      </button>

      <div className="nb-switch__meta">
        <label htmlFor={switchId} id={labelId} className="nb-text nb-text--header6 nb-switch__label">
          {label}
        </label>
        {description && (
          <Text component="span" variant="body4" id={descId} className="nb-switch__description">
            {description}
          </Text>
        )}
      </div>
    </div>
  );
};
