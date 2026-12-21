import React, {type CSSProperties, type HTMLAttributes} from 'react';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {
  gridItemVariants,
  gridVariants,
  type GridAlign,
  type GridColumnCount,
  type GridColumnsMode,
  type GridJustify,
  type GridMinColumn,
  type GridRowSpan,
  type GridSpace,
  type GridSpan,
  type GridSubgrid,
  type ResponsiveValue,
} from '../../variants/grid';
import './Grid.css';

export type GridElement =
  | 'div'
  | 'section'
  | 'article'
  | 'aside'
  | 'main'
  | 'header'
  | 'footer'
  | 'ul'
  | 'ol';

export type GridItemElement =
  | 'div'
  | 'section'
  | 'article'
  | 'aside'
  | 'main'
  | 'header'
  | 'footer'
  | 'li';

export type GridResponsiveMode = 'container' | 'viewport';

type CSSVarStyle = CSSProperties & Record<`--nb-grid-${string}`, string | number>;

const toSpaceKey = (
  value?: GridSpace
): '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | undefined =>
  value === undefined ? undefined : (String(value) as '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10');

const isResponsiveObject = <T,>(
  value: T | ResponsiveValue<T> | undefined
): value is ResponsiveValue<T> =>
  typeof value === 'object' && value !== null;

export interface GridProps extends HTMLAttributes<HTMLElement> {
  /**
   * Column track definition:
   * - `'auto-fit'` (default): fluid intrinsic tracks that stretch to fill the row.
   * - `'auto-fill'`: fluid intrinsic tracks that preserve empty column slots.
   * - Explicit count (`1`, `2`, `3`, `4`, `5`, `6`, `12`).
   * - Responsive map (`{ base, sm, md, lg, xl }`) evaluated against the grid's container width by default.
   */
  columns?: GridColumnsMode | ResponsiveValue<GridColumnCount>;
  /**
   * Minimum column width preset for `'auto-fit'` / `'auto-fill'` modes,
   * derived from Nebula's `--nb-10` (64 px) unit:
   * - `'S'`: 224 px (compact telemetry tiles)
   * - `'M'`: 320 px (standard panels and form cards, default)
   * - `'L'`: 416 px (wide console modules)
   */
  minColumn?: GridMinColumn;
  /**
   * Token-locked gap between rows and columns (`0`–`10` → `var(--nb-0)`…`var(--nb-10)`).
   * Default `6` (`24px`); smaller gaps (`3`–`6`) step up one token vertically on mobile (`< 768px`) unless `rowGap` is set.
   */
  gap?: GridSpace;
  /** Optional vertical row-gap override from Nebula's spacing scale (`0`–`10`). */
  rowGap?: GridSpace;
  /** Optional horizontal column-gap override from Nebula's spacing scale (`0`–`10`). */
  columnGap?: GridSpace;
  /** Optional token-locked inner padding (`0`–`10` → `var(--nb-0)`…`var(--nb-10)`). */
  padding?: GridSpace;
  /** Vertical alignment of grid items within their tracks (`align-items`). Default `'stretch'`. */
  align?: GridAlign;
  /** Horizontal alignment of grid items within their tracks (`justify-items`). Default `'stretch'`. */
  justify?: GridJustify;
  /**
   * Stretch the grid and its rows to fill the available vertical height of its parent
   * (e.g. a viewport-sized `Panel` body), while still adapting and scrolling cleanly
   * when content exceeds that height. Default `false`.
   */
  fullHeight?: boolean;
  /**
   * Breakpoint evaluation mode for responsive `columns` and `GridItem` `colSpan`:
   * - `'container'` (default): uses CSS `@container` queries so grids adapt to enclosing `Panel` width.
   * - `'viewport'`: uses standard `@media` viewport queries.
   */
  responsive?: GridResponsiveMode;
  /** Semantic HTML element rendered by the grid container. Default `'div'`. */
  as?: GridElement;
  /** Optional className applied to the outer container-query wrapper when `responsive="container"`. */
  containerClassName?: string;
}

/**
 * Nebula CSS Grid layout primitive.
 *
 * Enforces Nebula's spacing scale (`--nb-0`…`--nb-10`), intrinsic fluid tracks
 * (`auto-fit` / `auto-fill`), and container-query responsive breakpoints
 * (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`) that adapt cleanly
 * inside nested `Panel`s.
 */
export const Grid = ({
  columns = 'auto-fit',
  minColumn = 'M',
  gap = 6,
  rowGap,
  columnGap,
  padding,
  align = 'stretch',
  justify = 'stretch',
  fullHeight = false,
  responsive = 'container',
  as = 'div',
  containerClassName,
  className,
  style,
  children,
  ...rest
}: GridProps) => {
  const Component = as as React.ElementType;
  const cssVars: CSSVarStyle = {...(style as CSSVarStyle)};
  const extraClasses: string[] = [
    responsive === 'container' ? 'nb-grid--cq' : 'nb-grid--vp',
  ];

  if (columns === 'auto-fit') {
    extraClasses.push('nb-grid--auto-fit');
  } else if (columns === 'auto-fill') {
    extraClasses.push('nb-grid--auto-fill');
  } else if (isResponsiveObject(columns)) {
    cssVars['--nb-grid-cols-base'] = Number(columns.base ?? 1);
    if (columns.sm !== undefined) {
      cssVars['--nb-grid-cols-sm'] = Number(columns.sm);
      extraClasses.push('nb-grid--sm-cols');
    }
    if (columns.md !== undefined) {
      cssVars['--nb-grid-cols-md'] = Number(columns.md);
      extraClasses.push('nb-grid--md-cols');
    }
    if (columns.lg !== undefined) {
      cssVars['--nb-grid-cols-lg'] = Number(columns.lg);
      extraClasses.push('nb-grid--lg-cols');
    }
    if (columns.xl !== undefined) {
      cssVars['--nb-grid-cols-xl'] = Number(columns.xl);
      extraClasses.push('nb-grid--xl-cols');
    }
  } else {
    cssVars['--nb-grid-cols-base'] = Number(columns);
  }

  const gridElement = (
    <Component
      className={clsxMerge(
        gridVariants({
          gap: toSpaceKey(gap),
          rowGap: toSpaceKey(rowGap),
          columnGap: toSpaceKey(columnGap),
          padding: toSpaceKey(padding),
          minColumn,
          align,
          justify,
          fullHeight,
        }),
        ...extraClasses,
        className
      )}
      style={Object.keys(cssVars).length > 0 ? cssVars : undefined}
      {...rest}
    >
      {children}
    </Component>
  );

  if (responsive === 'container') {
    return (
      <div
        className={clsxMerge(
          'nb-grid-container',
          fullHeight && 'nb-grid-container--full-height',
          containerClassName
        )}
      >
        {gridElement}
      </div>
    );
  }

  return gridElement;
};

export interface GridItemProps extends HTMLAttributes<HTMLElement> {
  /**
   * Number of columns to span (`1`–`12` or `'full'` for `1 / -1`),
   * or a responsive breakpoint map `{ base, sm, md, lg, xl }`.
   */
  colSpan?: GridSpan | ResponsiveValue<GridSpan>;
  /** Number of rows to span (`1`–`6`). Pair with `subgrid="rows"` to align sibling card internals. */
  rowSpan?: GridRowSpan;
  /** Explicit starting column line (`1`–`12`). */
  colStart?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  /**
   * Enable CSS Subgrid on this item so its children align with parent grid tracks:
   * - `true` or `'rows'`: `grid-template-rows: subgrid`
   * - `'columns'`: `grid-template-columns: subgrid`
   * - `'both'`: subgrid on both axes
   */
  subgrid?: GridSubgrid;
  /** Vertical self-alignment within the grid cell (`align-self`). */
  alignSelf?: GridAlign;
  /** Horizontal self-alignment within the grid cell (`justify-self`). */
  justifySelf?: GridJustify;
  /** Semantic HTML element rendered by the grid item. Default `'div'`. */
  as?: GridItemElement;
}

const applySpan = (
  bp: 'base' | 'sm' | 'md' | 'lg' | 'xl',
  value: GridSpan | undefined,
  cssVars: CSSVarStyle,
  classes: string[]
) => {
  if (value === undefined) return;
  if (value === 'full') {
    classes.push(`nb-grid__item--span-${bp}-full`);
  } else {
    cssVars[`--nb-grid-span-${bp}`] = Number(value);
    classes.push(`nb-grid__item--span-${bp}`);
  }
};

/**
 * Child placement and span primitive for `Grid`.
 *
 * Sets `min-inline-size: 0` by default to prevent overflow from wide inputs or
 * unbreakable content, and supports responsive `colSpan`, `rowSpan`, `colStart`,
 * and CSS `subgrid`.
 */
export const GridItem = ({
  colSpan,
  rowSpan,
  colStart,
  subgrid = false,
  alignSelf,
  justifySelf,
  as = 'div',
  className,
  style,
  children,
  ...rest
}: GridItemProps) => {
  const Component = as as React.ElementType;
  const cssVars: CSSVarStyle = {...(style as CSSVarStyle)};
  const extraClasses: string[] = [];

  if (isResponsiveObject(colSpan)) {
    applySpan('base', colSpan.base, cssVars, extraClasses);
    applySpan('sm', colSpan.sm, cssVars, extraClasses);
    applySpan('md', colSpan.md, cssVars, extraClasses);
    applySpan('lg', colSpan.lg, cssVars, extraClasses);
    applySpan('xl', colSpan.xl, cssVars, extraClasses);
  } else {
    applySpan('base', colSpan, cssVars, extraClasses);
  }

  if (rowSpan !== undefined) {
    cssVars['--nb-grid-row-span'] = Number(rowSpan);
    extraClasses.push('nb-grid__item--row-span');
  }

  if (colStart !== undefined) {
    cssVars['--nb-grid-col-start'] = colStart;
    extraClasses.push('nb-grid__item--col-start');
  }

  const normalizedSubgrid =
    subgrid === true ? 'rows' : subgrid === false ? 'none' : subgrid;

  return (
    <Component
      className={clsxMerge(
        gridItemVariants({
          alignSelf,
          justifySelf,
          subgrid: normalizedSubgrid,
        }),
        ...extraClasses,
        className
      )}
      style={Object.keys(cssVars).length > 0 ? cssVars : undefined}
      {...rest}
    >
      {children}
    </Component>
  );
};
