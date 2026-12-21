import {useId, useState, type ComponentPropsWithRef, type MouseEvent, type ReactNode} from 'react';
import * as drawer from '@zag-js/drawer';
import * as select from '@zag-js/select';
import {normalizeProps, Portal, useMachine} from '@zag-js/react';
import {CheckIcon} from '@heroicons/react/24/solid';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {restoreNativeFocus} from '../../common/utils/restoreNativeFocus';
import {useBreakpoint} from '../../hook/useBreakpoint';
import {useTheme} from '../themeProvider/themeContext.ts';
import {buttonVariants} from '../../variants';
import {
  selectContentVariants,
  selectVariants,
  type SelectAlign,
  type SelectOutline,
  type SelectRounded,
  type SelectRound,
  type SelectSize,
  type SelectVariant,
} from '../../variants/select';
import '../sheet/Sheet.css';
import './Select.css';

// The select/drawer machines track focus-visible (reads HTMLElement.prototype.focus),
// which Storybook can break — see restoreNativeFocus.
restoreNativeFocus();

export type SelectMode = 'auto' | 'select' | 'sheet';
export type SelectBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

const BREAKPOINT_ORDER: readonly SelectBreakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];

export interface SelectItem {
  label: string;
  value: string;
  disabled?: boolean;
}

type SelectElementProps = Omit<ComponentPropsWithRef<'div'>, 'onSelect'>;

export interface SelectProps extends SelectElementProps {
  /** The options to render. */
  items: SelectItem[];
  /** Label rendered above the trigger. */
  label?: string;
  /** Text shown when no option is selected. */
  placeholder?: string;
  /** The controlled selected values. */
  value?: string[];
  /** The initial selected values. */
  defaultValue?: string[];
  /** Called when the selection changes. */
  onValueChange?: (value: string[]) => void;
  /** Called when an item is selected. */
  onSelect?: (value: string) => void;
  /** Whether multiple options can be selected. */
  multiple?: boolean;
  /** The `name` attribute of the underlying hidden select (for forms). */
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  readOnly?: boolean;
  /** Whether the popup closes after selecting. */
  closeOnSelect?: boolean;
  /** Whether keyboard navigation loops. */
  loopFocus?: boolean;
  /** Whether a selected item can be clicked again to clear it (single select). */
  deselectable?: boolean;
  /** The controlled open state. */
  open?: boolean;
  /** The initial open state. */
  defaultOpen?: boolean;
  /** Called when the popup opens or closes. */
  onOpenChange?: (open: boolean) => void;
  size?: SelectSize;
  variant?: SelectVariant;
  rounded?: SelectRounded;
  /** Popup panel corner rounding (desktop dropdown only). */
  round?: SelectRound;
  /** Popup panel outline tone (desktop dropdown only). */
  outline?: SelectOutline;
  /** Where the popup is placed relative to the trigger (desktop dropdown only). */
  align?: SelectAlign;
  /** The options used to position the popup. Overrides `align` (desktop dropdown only). */
  positioning?: select.PositioningOptions;
  /** Content rendered in the trigger indicator slot (e.g. a chevron). */
  indicator?: ReactNode;
  /** Sheet header title (bottom sheet only; defaults to `label` or `placeholder`). */
  title?: string;
  /** Optional description rendered under the sheet title (bottom sheet only). */
  description?: string;
  /**
   * Which presentation to use.
   * - `auto`: dropdown on desktop, bottom sheet below `breakpoint` (default)
   * - `select`: always the dropdown
   * - `sheet`: always the bottom sheet
   */
  mode?: SelectMode;
  /** The breakpoint at which the select switches to the bottom sheet (used when `mode="auto"`). */
  breakpoint?: SelectBreakpoint;
  contentClassName?: string;
  itemClassName?: string;
  triggerClassName?: string;
  labelClassName?: string;
}

const alignToPlacement = (align: SelectAlign): 'bottom' | 'bottom-start' | 'bottom-end' => {
  switch (align) {
    case 'start':
      return 'bottom-start';
    case 'center':
      return 'bottom';
    case 'end':
      return 'bottom-end';
  }
};

const SelectDropdown = (props: SelectProps) => {
  const {
    items,
    label,
    placeholder = 'Select option',
    value,
    defaultValue,
    onValueChange,
    onSelect,
    multiple,
    name,
    disabled,
    invalid,
    required,
    readOnly,
    closeOnSelect,
    loopFocus,
    deselectable,
    open,
    defaultOpen,
    onOpenChange,
    size,
    variant,
    rounded,
    round,
    outline,
    align,
    positioning,
    indicator,
    title: _title,
    description: _description,
    mode: _mode,
    breakpoint: _breakpoint,
    className,
    contentClassName,
    itemClassName,
    triggerClassName,
    labelClassName,
    ...rest
  } = props;
  void [_title, _description, _mode, _breakpoint];

  const {theme, stylePreset} = useTheme();

  const collection = select.collection({
    items,
    itemToString: (item) => item.label,
    itemToValue: (item) => item.value,
    isItemDisabled: (item) => item.disabled === true,
  });

  const service = useMachine(select.machine, {
    id: useId(),
    collection,
    value,
    defaultValue,
    multiple,
    name,
    disabled,
    invalid,
    required,
    readOnly,
    closeOnSelect,
    loopFocus,
    deselectable,
    open,
    defaultOpen,
    positioning: {placement: alignToPlacement(align ?? 'start'), ...positioning},
    onValueChange: (details) => onValueChange?.(details.value),
    onSelect: (details) => onSelect?.(details.value),
    onOpenChange: (details) => onOpenChange?.(details.open),
  });

  const api = select.connect(service, normalizeProps);

  return (
    <div className={clsxMerge('nb-select', selectVariants({size, align}), className)} {...rest}>
      <div {...api.getControlProps()} className="nb-select__control">
        {Boolean(label) && (
          <label {...api.getLabelProps()} className={clsxMerge('nb-select__label', labelClassName)}>
            {label}
          </label>
        )}
        <button
          {...api.getTriggerProps()}
          className={clsxMerge(
            buttonVariants({size, variant, rounded}),
            'nb-select__trigger',
            triggerClassName
          )}
        >
          <span {...api.getValueTextProps()} className="nb-select__value">
            {api.valueAsString || placeholder}
          </span>
          {Boolean(indicator) && (
            <span {...api.getIndicatorProps()} className="nb-select__indicator">
              {indicator}
            </span>
          )}
        </button>
      </div>
      <select {...api.getHiddenSelectProps()}>
        {items.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
      <Portal>
        <div
          data-nb-theme={theme}
          data-nb-style={stylePreset}
          {...api.getPositionerProps()}
          className={clsxMerge('nb-select__positioner', selectVariants({size, align}))}
        >
          <ul
            {...api.getContentProps()}
            className={clsxMerge(selectContentVariants({round, outline}), contentClassName)}
          >
            {items.map((item) => {
              const state = api.getItemState({item});
              return (
                <li
                  key={item.value}
                  {...api.getItemProps({item})}
                  className={clsxMerge('nb-select__item', itemClassName)}
                >
                  <span {...api.getItemTextProps({item})}>{item.label}</span>
                  {state.selected && (
                    <span {...api.getItemIndicatorProps({item})} className="nb-select__item-indicator">
                      <CheckIcon width={14} height={14}/>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </Portal>
    </div>
  );
};

const SelectSheet = (props: SelectProps) => {
  const {
    items,
    label,
    placeholder = 'Select option',
    value,
    defaultValue,
    onValueChange,
    onSelect,
    multiple,
    name,
    disabled,
    invalid,
    required,
    readOnly,
    closeOnSelect,
    loopFocus: _loopFocus,
    deselectable,
    open,
    defaultOpen,
    onOpenChange,
    size,
    variant,
    rounded,
    round: _round,
    outline: _outline,
    align,
    positioning: _positioning,
    indicator,
    title,
    description,
    mode: _mode,
    breakpoint: _breakpoint,
    className,
    contentClassName,
    itemClassName,
    triggerClassName,
    labelClassName,
    ...rest
  } = props;
  void [_loopFocus, _round, _outline, _positioning, _mode, _breakpoint];

  const {theme, stylePreset} = useTheme();
  const [internalValue, setInternalValue] = useState<string[]>(defaultValue ?? []);
  const selectedValues = value ?? internalValue;
  const labelId = useId();
  const triggerId = useId();

  restoreNativeFocus();

  const service = useMachine(drawer.machine, {
    id: useId(),
    open,
    defaultOpen,
    modal: true,
    preventScroll: true,
    closeOnInteractOutside: true,
    closeOnEscape: true,
    snapPoints: [1],
    swipeDirection: 'down',
    onOpenChange: (details) => onOpenChange?.(details.open),
  });

  const api = drawer.connect(service, normalizeProps);

  const valueAsString = items
    .filter((item) => selectedValues.includes(item.value))
    .map((item) => item.label)
    .join(', ');
  const isPlaceholderShown = !valueAsString;
  const sheetTitle = title ?? label ?? placeholder;

  const handleSelectItem = (item: SelectItem) => {
    if (item.disabled || disabled || readOnly) return;

    const isSelected = selectedValues.includes(item.value);
    let nextValue: string[];
    if (multiple) {
      nextValue = isSelected
        ? selectedValues.filter((v) => v !== item.value)
        : [...selectedValues, item.value];
    } else if (deselectable && isSelected) {
      nextValue = [];
    } else {
      nextValue = [item.value];
    }

    if (value === undefined) {
      setInternalValue(nextValue);
    }

    onSelect?.(item.value);
    onValueChange?.(nextValue);

    const shouldClose = closeOnSelect ?? !multiple;
    if (shouldClose) {
      api.setOpen(false);
    }
  };

  const triggerProps = api.getTriggerProps();
  const handleTriggerClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (disabled || readOnly) {
      event.preventDefault();
      return;
    }
    triggerProps.onClick?.(event);
  };

  return (
    <div className={clsxMerge('nb-select', selectVariants({size, align}), className)} {...rest}>
      <div className="nb-select__control">
        {Boolean(label) && (
          <label
            id={labelId}
            htmlFor={triggerId}
            data-disabled={disabled ? '' : undefined}
            className={clsxMerge('nb-select__label', labelClassName)}
          >
            {label}
          </label>
        )}
        <button
          {...triggerProps}
          id={triggerId}
          type="button"
          disabled={disabled}
          aria-labelledby={label ? labelId : undefined}
          data-placeholder-shown={isPlaceholderShown ? '' : undefined}
          data-invalid={invalid ? '' : undefined}
          onClick={handleTriggerClick}
          className={clsxMerge(
            buttonVariants({size, variant, rounded}),
            'nb-select__trigger',
            triggerClassName
          )}
        >
          <span className="nb-select__value">
            {valueAsString || placeholder}
          </span>
          {Boolean(indicator) && (
            <span
              data-part="indicator"
              data-state={api.open ? 'open' : 'closed'}
              className="nb-select__indicator"
            >
              {indicator}
            </span>
          )}
        </button>
      </div>
      <select
        aria-hidden="true"
        tabIndex={-1}
        name={name}
        multiple={multiple}
        disabled={disabled}
        required={required}
        value={multiple ? selectedValues : (selectedValues[0] ?? '')}
        onChange={() => {}}
        style={{
          border: 0,
          clip: 'rect(0 0 0 0)',
          height: '1px',
          margin: '-1px',
          overflow: 'hidden',
          padding: 0,
          position: 'absolute',
          width: '1px',
          whiteSpace: 'nowrap',
        }}
      >
        {!multiple && <option value="" />}
        {items.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
      <Portal>
        <div
          data-nb-theme={theme}
          data-nb-style={stylePreset}
          {...api.getPositionerProps()}
          className={clsxMerge(
            'nb-sheet__positioner',
            `nb-sheet--size-${(size ?? 'M').toLowerCase()}`
          )}
        >
          <div {...api.getBackdropProps()} className="nb-sheet__backdrop" />
          <div
            {...api.getContentProps()}
            className={clsxMerge('nb-sheet__content', contentClassName)}
          >
            <button {...api.getGrabberProps()} className="nb-sheet__grabber">
              <span {...api.getGrabberIndicatorProps()} className="nb-sheet__grabber-indicator" />
            </button>
            {Boolean(sheetTitle) && (
              <h2 {...api.getTitleProps()} className="nb-sheet__title">
                {sheetTitle}
              </h2>
            )}
            {Boolean(description) && (
              <p {...api.getDescriptionProps()} className="nb-sheet__description">
                {description}
              </p>
            )}
            <div
              className="nb-sheet__items"
              role="listbox"
              aria-multiselectable={multiple || undefined}
            >
              {items.map((item) => {
                const isSelected = selectedValues.includes(item.value);
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-state={isSelected ? 'checked' : 'unchecked'}
                    disabled={item.disabled}
                    className={clsxMerge('nb-sheet__item', itemClassName)}
                    onClick={() => handleSelectItem(item)}
                  >
                    <span>{item.label}</span>
                    {isSelected && (
                      <span className="nb-select__item-indicator">
                        <CheckIcon width={14} height={14}/>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Portal>
    </div>
  );
};

/**
 * Responsive Select — renders a floating listbox dropdown on desktop and
 * automatically switches to a touch-friendly bottom `Sheet` on mobile
 * (`< breakpoint`, default `md` / `768px`), matching `Menu`.
 */
export const Select = (props: SelectProps) => {
  const {mode = 'auto', breakpoint = 'md'} = props;
  const {current} = useBreakpoint();

  const showSheet =
    mode === 'sheet' ||
    (mode === 'auto' &&
      BREAKPOINT_ORDER.indexOf(current as SelectBreakpoint) <
        BREAKPOINT_ORDER.indexOf(breakpoint));

  if (showSheet) {
    return <SelectSheet {...props} />;
  }

  return <SelectDropdown {...props} />;
};
