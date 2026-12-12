import {useEffect, useId, useRef, useState} from 'react';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {Text} from '../typography/Typography.tsx';
import './SegmentedControl.css';

export interface SegmentedOption {
  /** Machine value for the option. */
  value: string;
  /** Visible option label. */
  label: string;
  /** Disables selection of this individual option. */
  disabled?: boolean;
}

export interface SegmentedControlProps {
  /** Accessible group label (rendered above the rail). */
  label?: string;
  /** Ordered list of options rendered along the rail. */
  options: SegmentedOption[];
  /** Controlled active value. */
  value?: string;
  /** Initial active value when uncontrolled. */
  defaultValue?: string;
  /** Called whenever the active option changes. */
  onValueChange?: (value: string) => void;
  /** Disables the entire segmented rail. */
  disabled?: boolean;
  /** Optional extra CSS class on the root container. */
  className?: string;
}

/**
 * Sculpted Segmented Rail:
 * Recessed asymmetric LCARS channel where a solid primary capsule glides
 * smoothly beneath the active option.
 */
export const SegmentedControl = (props: SegmentedControlProps) => {
  const {
    label,
    options,
    value,
    defaultValue,
    onValueChange,
    disabled = false,
    className,
  } = props;

  const fallbackInitial = defaultValue ?? options[0]?.value ?? '';
  const [internal, setInternal] = useState(fallbackInitial);
  const isControlled = value !== undefined;
  const activeValue = isControlled ? value : internal;

  const labelId = useId();
  const railRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{left: number; width: number}>({
    left: 4,
    width: 0,
  });

  useEffect(() => {
    const sync = () => {
      const btn = btnRefs.current[activeValue];
      if (!btn) return;
      setIndicator({left: btn.offsetLeft, width: btn.offsetWidth});
    };
    sync();
    const el = railRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeValue, options]);

  const select = (next: string) => {
    if (disabled) return;
    if (!isControlled) setInternal(next);
    onValueChange?.(next);
  };

  return (
    <div className={clsxMerge('nb-segmented', disabled && 'nb-segmented--disabled', className)}>
      {label && (
        <Text component="span" variant="caption" id={labelId} className="nb-segmented__label">
          {label}
        </Text>
      )}
      <div
        ref={railRef}
        className="nb-segmented__rail"
        role="radiogroup"
        aria-labelledby={label ? labelId : undefined}
        aria-label={!label ? 'Segmented control' : undefined}
      >
        {indicator.width > 0 && (
          <span
            className="nb-segmented__pill"
            style={{
              width: `${indicator.width}px`,
              transform: `translateX(${indicator.left}px)`,
            }}
            aria-hidden="true"
          />
        )}
        {options.map((opt) => {
          const active = opt.value === activeValue;
          const isOptDisabled = disabled || Boolean(opt.disabled);
          return (
            <button
              key={opt.value}
              ref={(node) => {
                btnRefs.current[opt.value] = node;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={isOptDisabled}
              className={clsxMerge(
                'nb-segmented__option',
                active && 'nb-segmented__option--active'
              )}
              onClick={() => select(opt.value)}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
