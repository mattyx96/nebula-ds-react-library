import {useId, useState} from 'react';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {Button} from '../button/Button.tsx';
import {Text} from '../typography/Typography.tsx';
import {useSound} from '../themeProvider/themeContext.ts';
import './Slider.css';

export interface SliderProps {
  /** Label displayed above the fader well. */
  label: string;
  /** Controlled numeric value. */
  value?: number;
  /** Initial value when uncontrolled (defaults to `50`). */
  defaultValue?: number;
  /** Minimum value (defaults to `0`). */
  min?: number;
  /** Maximum value (defaults to `100`). */
  max?: number;
  /** Step increment (defaults to `1`). */
  step?: number;
  /** Unit suffix rendered beside the numeric readout (defaults to `'%'`). */
  unit?: string;
  /** Optional snap-detent quick-stop buttons rendered below the fader. */
  stops?: number[];
  /** Called whenever the value changes. */
  onValueChange?: (value: number) => void;
  /** Disables interaction. */
  disabled?: boolean;
  /** Optional extra CSS class on the root container. */
  className?: string;
}

/**
 * Vernier Detent Fader:
 * Dieter Rams Braun-inspired linear range fader with a ridged sliding thumb,
 * graduated vernier ticks, live numeric readout, and optional snap-detent stops.
 */
export const Slider = (props: SliderProps) => {
  const {
    label,
    value,
    defaultValue = 50,
    min = 0,
    max = 100,
    step = 1,
    unit = '%',
    stops,
    onValueChange,
    disabled = false,
    className,
  } = props;

  const [internal, setInternal] = useState(defaultValue);
  const {play} = useSound();
  const isControlled = value !== undefined;
  const current = isControlled ? value : internal;

  const id = useId();
  const ratio = max > min ? Math.max(0, Math.min(1, (current - min) / (max - min))) : 0;
  const percent = ratio * 100;

  const update = (next: number) => {
    if (disabled) return;
    const clamped = Math.max(min, Math.min(max, next));
    if (clamped !== current) play('tick');
    if (!isControlled) setInternal(clamped);
    onValueChange?.(clamped);
  };

  return (
    <div className={clsxMerge('nb-slider', disabled && 'nb-slider--disabled', className)}>
      <div className="nb-slider__head">
        <label htmlFor={id} className="nb-slider__label">
          {label}
        </label>
        <Text component="span" variant="header6" className="nb-slider__readout">
          {current}
          {unit}
        </Text>
      </div>

      <div className="nb-slider__well">
        <div className="nb-slider__fill" style={{width: `${percent}%`}} aria-hidden="true"/>
        <div className="nb-slider__ticks" aria-hidden="true">
          {Array.from({length: 21}, (_, i) => (
            <span
              key={i}
              className={clsxMerge(
                'nb-slider__tick',
                i % 5 === 0 && 'nb-slider__tick--major'
              )}
            />
          ))}
        </div>
        <div
          className="nb-slider__thumb"
          style={{left: `calc(${percent}% - ${percent * 0.34}px)`}}
          aria-hidden="true"
        >
          <span className="nb-slider__grip"/>
          <span className="nb-slider__grip"/>
          <span className="nb-slider__grip"/>
        </div>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={current}
          disabled={disabled}
          onChange={(e) => update(Number(e.target.value))}
          className="nb-slider__native"
        />
      </div>

      {stops && stops.length > 0 && (
        <div className="nb-slider__stops">
          {stops.map((stop) => (
            <Button
              key={stop}
              size="S"
              variant={current === stop ? 'outlined' : 'text'}
              disabled={disabled}
              text={`${stop}${unit}`}
              onClick={() => update(stop)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
