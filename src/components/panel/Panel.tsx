import React, {type ComponentPropsWithRef} from 'react';
import {type VariantProps} from 'class-variance-authority';
import {clsxMerge} from '../../common/utils/classNameUtils';
import './Panel.css';
import {panelVariants} from '../../variants/panel/paper';

type DivElementProps = ComponentPropsWithRef<'div'>;

interface PanelPropsBase
  extends DivElementProps,
    VariantProps<typeof panelVariants> {
}

export interface PanelProps extends PanelPropsBase {
  /** Optional title block rendered above the panel body (use `<Text variant="header6">`). */
  renderTitle?: React.ReactNode;
  /** Optional action block rendered below `children`, inside the panel. */
  renderActions?: React.ReactNode;
  /** Extra classes for the inner panel surface (the outer wrapper takes `className`). */
  panelClassName?: string;
}

/**
 * Nebula Panel — a clean, uniform-radius surface container for structuring
 * visual hierarchy inside pages and `ScoopedPanel` hulls.
 *
 * - `surface` (`'default' | 'subtle' | 'elevated'`) sets the background layer
 *   so nested panels read clearly against their parent (`ScoopedPanel` or page).
 * - `outline` (`'50' | '200' | '500' | '700'`) controls hairline / accent border
 *   weight (defaults to `'200'`).
 */
export const Panel = (props: PanelProps) => {
  const {
    children,
    renderActions,
    renderTitle,
    panelClassName,
    className,
    surface,
    outline,
    onClick,
    ...rest
  } = props;

  return (
    <div className={clsxMerge('nb-panel', className)}>
      {Boolean(renderTitle) && (
        <div className="nb-panel__title">
          {renderTitle}
        </div>
      )}
      <div
        className={clsxMerge(
          panelVariants({
            surface,
            outline,
          }),
          panelClassName
        )}
        onClick={(event) => {
          event.stopPropagation();
          onClick?.(event);
        }}
        {...rest}
      >
        {Boolean(children) && children}
        {Boolean(renderActions) && renderActions}
      </div>
    </div>
  );
};

/** @deprecated Use `Panel` — historical alias. */
export const Paper = Panel;

/** @deprecated Use `PanelProps`. */
export type PaperProps = PanelProps;
