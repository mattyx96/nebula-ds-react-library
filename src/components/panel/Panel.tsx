import {
  Children,
  createContext,
  isValidElement,
  type ComponentPropsWithRef,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {type VariantProps} from 'class-variance-authority';
import {EllipsisHorizontalIcon, EllipsisVerticalIcon} from '@heroicons/react/24/solid';
import {clsxMerge} from '../../common/utils/classNameUtils';
import type {MenuItem} from '../../common/types';
import {panelVariants} from '../../variants/panel/paper';
import {Button} from '../button/Button.tsx';
import {IconButton} from '../button/IconButton.tsx';
import {Text} from '../typography/Typography.tsx';
import {
  buildUnifiedPanelHull,
  DEFAULT_PANEL_SCOOP_RADIUS,
  readPanelScoopRadius,
  type PanelFooterAlign,
  type PanelTitlePlacement,
} from './panelHull.ts';
import './Panel.css';

export type {PanelFooterAlign, PanelTitlePlacement} from './panelHull.ts';
export type PanelStackShape = 'half-right' | 'half-left' | 'pill';

export interface PanelActionItem {
  /** Stable unique identifier for the action. */
  id: string;
  /** Accessible and visible label for the action. */
  label: string;
  /** Optional `@heroicons/react` icon element. */
  icon?: ReactNode;
  /** Nebula button emphasis variant. */
  variant?: 'filled' | 'outlined' | 'standard' | 'text';
  /** Explicit rounded corner override (used on vertical stacks; horizontal stacks enforce pill/half-pill rules). */
  rounded?: 'Default' | 'R' | 'L';
  /** Render as an `IconButton` when an icon is provided. */
  iconOnly?: boolean;
  /** Click handler invoked directly or via the responsive overflow menu. */
  onClick?: () => void;
}

const PANEL_SM_BREAKPOINT = 768;

type PanelContextValue = {
  isCompact: boolean;
  width: number;
};

const PanelContext = createContext<PanelContextValue>({
  isCompact: false,
  width: 0,
});

type PanelBayContextValue = {
  bay: 'header' | 'other';
  extraOverflowItems: PanelActionItem[];
};

const PanelBayContext = createContext<PanelBayContextValue>({
  bay: 'other',
  extraOverflowItems: [],
});

export interface PanelActionGroupProps {
  /** Action definitions rendered inside a sculpted `Panel` bay. */
  items: PanelActionItem[];
  /** Layout direction: `'horizontal'` for header/footer bays, `'vertical'` for left/right flanks. */
  orientation?: 'horizontal' | 'vertical';
  /** Horizontal LCARS stacking silhouette (`- - >`, `< - -`, or `< - - >`). */
  stackShape?: PanelStackShape;
  /** Maximum visible actions before collapsing extras into the three-dots overflow menu on compact widths. */
  compactMax?: number;
  /** Accessible label for the overflow menu trigger button. */
  overflowLabel?: string;
  /** Title shown inside the mobile bottom Sheet when the overflow menu opens. */
  overflowTitle?: string;
}

/**
 * Responsive action bar for `Panel` bays:
 * - On desktop/wide containers, renders all `items`.
 * - On compact/mobile containers (`panelWidth < 560px`), keeps `compactMax`
 *   item(s) visible and collapses the rest into a three-dots overflow `Menu`
 *   (which adapts to a bottom `Sheet` on mobile).
 * - Enforces Nebula's horizontal pill (`< - - >`) or half-pill (`- - >` / `< - -`)
 *   stacking grammar in both expanded and collapsed states.
 */
export const PanelActionGroup = (props: PanelActionGroupProps) => {
  const {
    items,
    orientation = 'horizontal',
    stackShape = 'half-right',
    compactMax = orientation === 'vertical' ? 2 : 1,
    overflowLabel = 'More actions',
    overflowTitle = 'More actions',
  } = props;
  const {isCompact} = useContext(PanelContext);
  const {bay, extraOverflowItems} = useContext(PanelBayContext);
  const injectedOverflow = bay === 'header' ? extraOverflowItems : [];

  if (items.length === 0 && injectedOverflow.length === 0) return null;

  const shouldCollapse = isCompact && items.length > compactMax;
  const collapseToEnd = orientation === 'horizontal' && stackShape === 'half-right';
  const visibleItems = shouldCollapse
    ? collapseToEnd
      ? items.slice(items.length - compactMax)
      : items.slice(0, compactMax)
    : items;
  const baseOverflowItems = shouldCollapse
    ? collapseToEnd
      ? items.slice(0, items.length - compactMax)
      : items.slice(compactMax)
    : [];
  const overflowItems =
    injectedOverflow.length > 0 ? [...baseOverflowItems, ...injectedOverflow] : baseOverflowItems;

  const menuItems: MenuItem[] = overflowItems.map((item) => ({
    value: item.id,
    text: item.label,
    leftIcon: item.icon ? (
      <span className="nb-panel-action-group__menu-icon">{item.icon}</span>
    ) : undefined,
    onSelect: () => item.onClick?.(),
  }));

  const hasOverflow = overflowItems.length > 0;
  const overflowBefore = hasOverflow && collapseToEnd;
  const totalHorizontalSlots = visibleItems.length + (hasOverflow ? 1 : 0);

  const resolveHorizontalRounded = (
    slotIndex: number
  ): NonNullable<PanelActionItem['rounded']> => {
    if (totalHorizontalSlots === 1) {
      return stackShape === 'half-left' ? 'L' : 'R';
    }
    if (slotIndex === 0) {
      return stackShape === 'pill' || stackShape === 'half-left' ? 'L' : 'Default';
    }
    if (slotIndex === totalHorizontalSlots - 1) {
      return stackShape === 'pill' || stackShape === 'half-right' ? 'R' : 'Default';
    }
    return 'Default';
  };

  const overflowRounded =
    orientation === 'vertical'
      ? (visibleItems[0]?.rounded ?? 'Default')
      : resolveHorizontalRounded(overflowBefore ? 0 : totalHorizontalSlots - 1);

  const overflowMenu = hasOverflow ? (
    <IconButton
      size="S"
      variant="standard"
      rounded={overflowRounded}
      icon={
        orientation === 'vertical' ? (
          <EllipsisVerticalIcon aria-hidden="true" />
        ) : (
          <EllipsisHorizontalIcon aria-hidden="true" />
        )
      }
      aria-label={overflowLabel}
      menu={{
        items: menuItems,
        align: 'end',
        title: overflowTitle,
        ariaLabel: overflowLabel,
      }}
    />
  ) : null;

  return (
    <div
      className={
        orientation === 'vertical'
          ? 'nb-panel__side-stack'
          : 'nb-panel__bay-row'
      }
    >
      {overflowBefore && overflowMenu}

      {visibleItems.map((item, idx) => {
        const slotIndex = overflowBefore ? idx + 1 : idx;
        const resolvedRounded =
          orientation === 'horizontal'
            ? resolveHorizontalRounded(slotIndex)
            : (item.rounded ?? 'Default');

        if (item.iconOnly && item.icon) {
          return (
            <IconButton
              key={item.id}
              size="S"
              variant={item.variant ?? 'standard'}
              rounded={resolvedRounded}
              icon={item.icon}
              aria-label={item.label}
              onClick={item.onClick}
            />
          );
        }

        return (
          <Button
            key={item.id}
            size="S"
            variant={item.variant ?? 'standard'}
            rounded={resolvedRounded}
            leftIcon={item.icon}
            text={item.label}
            onClick={item.onClick}
          />
        );
      })}

      {!overflowBefore && overflowMenu}
    </div>
  );
};

type DivElementProps = Omit<ComponentPropsWithRef<'div'>, 'title'>;

interface PanelPropsBase
  extends DivElementProps,
    VariantProps<typeof panelVariants> {}

export interface PanelProps extends PanelPropsBase {
  /**
   * Optional title for the panel.
   * - In flat mode, renders above the card (`string` renders as `<Text component="h6" variant="header6">`).
   * - In sculpted mode, renders on the top-left hull rail (`string` renders as `<Text component="span" variant="header5">`).
   */
  title?: ReactNode;
  /** @deprecated Prefer `title`. Optional title node rendered above a flat panel body. */
  renderTitle?: ReactNode;
  /** Optional inline action row rendered below `children` inside a flat panel. For sculpted panels, use `footerActions`. */
  renderActions?: ReactNode;
  /**
   * Opt into the sculpted SVG hull explicitly even when no bay props are passed.
   * Automatically enabled whenever `headerActions`, `leftSideActions`,
   * `rightSideActions`, `footerActions`, `titlePlacement`, `accentBorder`,
   * `cornerRadius`, or `bayOutset` is provided.
   */
  scooped?: boolean;
  /**
   * How `title` shapes the top-left of a sculpted hull:
   * - `'outside'` (default): title sits outside the hull in a carved concave bay, symmetric with `headerActions`.
   * - `'inside'`: hull roof stays at full top height across the title and cuts only around `headerActions`.
   */
  titlePlacement?: PanelTitlePlacement;
  /** Top-right header actions bay (auto-enables sculpted SVG hull). */
  headerActions?: ReactNode;
  /** Lateral side actions carved into the left vertical flank (auto-enables sculpted SVG hull). */
  leftSideActions?: ReactNode;
  /** Lateral side actions carved into the right vertical flank (auto-enables sculpted SVG hull). */
  rightSideActions?: ReactNode;
  /**
   * When `true` (default), `leftSideActions` and `rightSideActions` collapse off
   * the vertical flanks and are appended into the top-right `headerActions`
   * three-dots overflow menu whenever the panel width is `sm` or smaller (`< 768px`).
   */
  collapseSideActions?: boolean;
  /** Bottom footer actions bay (auto-enables sculpted SVG hull). */
  footerActions?: ReactNode;
  /** Which bottom corner hosts `footerActions` (default `'right'`). */
  footerAlign?: PanelFooterAlign;
  /** Emphasize the continuous SVG hull border in `--nb-primary-500` (auto-enables sculpted SVG hull). */
  accentBorder?: boolean;
  /** Air gap in px between the carved hull walls and docked bays (default `12`). */
  dockGap?: number;
  /**
   * Optional outward protrusion in px for docked action bays (`0` = flush with
   * the hull perimeter, default `0`). Positive values deliberately step action
   * bays outside the hull edge while preserving a uniform `dockGap`.
   */
  bayOutset?: number;
  /**
   * Explicit corner radius in px shared by all outer corners, scoop shoulders,
   * and concave fillets in sculpted mode. Defaults to the active style's `--nb-scoop-base-r` token.
   */
  cornerRadius?: number;
  /** Extra classes for the inner flat panel surface (or sculpted body wrapper). */
  panelClassName?: string;
}

type BoxSize = {width: number; height: number};

const containsPanelActionGroup = (node: ReactNode): boolean => {
  let found = false;
  Children.forEach(node, (child) => {
    if (found || !isValidElement(child)) return;
    if (child.type === PanelActionGroup) {
      found = true;
      return;
    }
    const childProps = child.props as {children?: ReactNode};
    if (childProps?.children) {
      found = containsPanelActionGroup(childProps.children);
    }
  });
  return found;
};

const extractSideActionItems = (node: ReactNode): PanelActionItem[] => {
  const collected: PanelActionItem[] = [];
  Children.forEach(node, (child, index) => {
    if (!isValidElement(child)) return;
    if (child.type === PanelActionGroup) {
      const groupProps = child.props as PanelActionGroupProps;
      if (Array.isArray(groupProps.items)) {
        collected.push(...groupProps.items);
      }
      return;
    }
    const elProps = child.props as {
      'aria-label'?: string;
      text?: string;
      icon?: ReactNode;
      leftIcon?: ReactNode;
      variant?: PanelActionItem['variant'];
      onClick?: () => void;
      children?: ReactNode;
    };
    const label = elProps['aria-label'] ?? elProps.text;
    if (label && (elProps.onClick || elProps.icon || elProps.leftIcon)) {
      collected.push({
        id: String(child.key ?? `${label}-${collected.length}-${index}`),
        label,
        icon: elProps.icon ?? elProps.leftIcon,
        variant: elProps.variant,
        onClick: elProps.onClick,
      });
      return;
    }
    if (elProps?.children) {
      collected.push(...extractSideActionItems(elProps.children));
    }
  });
  return collected;
};

const SculptedPanel = (props: PanelProps) => {
  const {
    title,
    renderTitle,
    renderActions,
    scooped,
    titlePlacement = 'outside',
    children,
    headerActions,
    leftSideActions,
    rightSideActions,
    collapseSideActions = true,
    footerActions,
    footerAlign = 'right',
    accentBorder = false,
    dockGap = 12,
    bayOutset = 0,
    cornerRadius,
    surface = 'elevated',
    outline = '500',
    panelClassName,
    className,
    onClick,
    ...rest
  } = props;
  void renderActions;
  void scooped;

  const resolvedTitle = title ?? renderTitle;

  const rootRef = useRef<HTMLDivElement>(null);
  const tabRef = useRef<HTMLDivElement>(null);
  const hdrRef = useRef<HTMLDivElement>(null);
  const leftSideRef = useRef<HTMLDivElement>(null);
  const rightSideRef = useRef<HTMLDivElement>(null);
  const ftrRef = useRef<HTMLDivElement>(null);

  const [rootSize, setRootSize] = useState<BoxSize>({width: 0, height: 0});
  const [tabSize, setTabSize] = useState<BoxSize>({width: 0, height: 0});
  const [hdrSize, setHdrSize] = useState<BoxSize>({width: 0, height: 0});
  const [leftSideSize, setLeftSideSize] = useState<BoxSize>({width: 0, height: 0});
  const [rightSideSize, setRightSideSize] = useState<BoxSize>({width: 0, height: 0});
  const [ftrSize, setFtrSize] = useState<BoxSize>({width: 0, height: 0});
  const [radius, setRadius] = useState<number>(DEFAULT_PANEL_SCOOP_RADIUS);

  useEffect(() => {
    const syncRadius = () => setRadius(readPanelScoopRadius(rootRef.current));
    syncRadius();
    if (typeof MutationObserver === 'undefined') return;
    const mo = new MutationObserver(syncRadius);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-nb-style', 'data-nb-theme'],
    });
    return () => mo.disconnect();
  }, []);

  const outset = Math.max(0, bayOutset);
  const isCompact = rootSize.width > 0 && rootSize.width < 560;
  const isSideCollapsed =
    collapseSideActions && rootSize.width > 0 && rootSize.width < PANEL_SM_BREAKPOINT;
  const sideOverflowItems = isSideCollapsed
    ? [...extractSideActionItems(leftSideActions), ...extractSideActionItems(rightSideActions)]
    : [];
  const showLeftSide = Boolean(leftSideActions) && !isSideCollapsed;
  const showRightSide = Boolean(rightSideActions) && !isSideCollapsed;
  const headerHasActionGroup = containsPanelActionGroup(headerActions);
  const showHeaderBay = Boolean(headerActions) || sideOverflowItems.length > 0;
  const hasTitle = Boolean(resolvedTitle);
  const hasHdr = showHeaderBay;

  useEffect(() => {
    const observers: ResizeObserver[] = [];

    const watch = (el: HTMLElement | null, setter: (size: BoxSize) => void) => {
      if (!el) {
        setter({width: 0, height: 0});
        return;
      }
      const update = () => {
        const rect = el.getBoundingClientRect();
        setter({width: Math.round(rect.width), height: Math.round(rect.height)});
      };
      update();
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(update);
        ro.observe(el);
        observers.push(ro);
      }
    };

    watch(rootRef.current, setRootSize);
    watch(tabRef.current, setTabSize);
    watch(hdrRef.current, setHdrSize);
    watch(leftSideRef.current, setLeftSideSize);
    watch(rightSideRef.current, setRightSideSize);
    watch(ftrRef.current, setFtrSize);

    return () => observers.forEach((ro) => ro.disconnect());
  }, [
    resolvedTitle,
    titlePlacement,
    showHeaderBay,
    showLeftSide,
    showRightSide,
    footerActions,
  ]);

  const effectiveTabW =
    hasTitle && tabSize.width > 0
      ? titlePlacement === 'inside'
        ? tabSize.width + 28
        : tabSize.width + dockGap + 8
      : 0;

  const effectiveHdrW =
    hasHdr && hdrSize.width > 0 ? Math.max(0, hdrSize.width - outset) + dockGap : 0;
  const effectiveHdrH =
    hasHdr && hdrSize.height > 0 ? Math.max(0, hdrSize.height - outset) + dockGap : 0;

  const minHorizontalGap = titlePlacement === 'outside' ? 56 : 36;
  const sameRowHeader =
    !hasTitle ||
    !hasHdr ||
    rootSize.width === 0 ||
    effectiveTabW + effectiveHdrW + minHorizontalGap <= rootSize.width;

  const tabTopOffset =
    titlePlacement === 'outside' && hasTitle && hasHdr && sameRowHeader && hdrSize.height > 0
      ? Math.max(0, Math.round((hdrSize.height - tabSize.height) / 2) - outset)
      : 0;
  const naturalTabH =
    hasTitle && tabSize.height > 0
      ? tabTopOffset + tabSize.height + (tabTopOffset > 0 ? Math.min(8, tabTopOffset + 2) : 10)
      : 0;
  const effectiveTabH = naturalTabH;

  const bodyTop = hasTitle && hasHdr && !sameRowHeader ? effectiveTabH + 1 : 1;

  const effectiveFtrW =
    footerActions && ftrSize.width > 0 ? Math.max(0, ftrSize.width - outset) + dockGap : 0;
  const effectiveFtrH =
    footerActions && ftrSize.height > 0 ? Math.max(0, ftrSize.height - outset) + dockGap : 0;

  const topRailClearance =
    hasTitle && hasHdr && !sameRowHeader
      ? effectiveTabH + effectiveHdrH
      : Math.max(effectiveTabH, effectiveHdrH);

  const sidePadY = dockGap;
  const hasTopLeftBay = titlePlacement === 'outside' && hasTitle && sameRowHeader;
  const hasTopRightBay = hasHdr;

  const leftSideTopY = Math.max(
    bodyTop + (hasTopLeftBay ? effectiveTabH + 34 : 24),
    topRailClearance + (hasTopLeftBay ? 34 : 18)
  );
  const rightSideTopY = Math.max(
    bodyTop + (hasTopRightBay ? Math.max(effectiveHdrH, hasTopLeftBay ? effectiveTabH : 0) + 34 : 24),
    topRailClearance + (hasTopRightBay ? 34 : 18)
  );

  const effectiveLeftSideW =
    showLeftSide && leftSideSize.width > 0
      ? Math.max(0, leftSideSize.width - outset) + dockGap
      : 0;
  const effectiveLeftSideH =
    showLeftSide && leftSideSize.height > 0 ? leftSideSize.height + sidePadY * 2 : 0;

  const effectiveRightSideW =
    showRightSide && rightSideSize.width > 0
      ? Math.max(0, rightSideSize.width - outset) + dockGap
      : 0;
  const effectiveRightSideH =
    showRightSide && rightSideSize.height > 0 ? rightSideSize.height + sidePadY * 2 : 0;

  const effectiveRadius = cornerRadius ?? radius;
  const strokeWidth = accentBorder || outline === '500' || outline === '700' ? 2 : 1;

  const hullPath = buildUnifiedPanelHull({
    width: rootSize.width,
    height: rootSize.height,
    strokeWidth,
    radius: effectiveRadius,
    titlePlacement,
    sameRowHeader,
    hasTitle,
    tabW: effectiveTabW,
    tabH: effectiveTabH,
    hdrW: effectiveHdrW,
    hdrH: effectiveHdrH,
    leftSideW: effectiveLeftSideW,
    leftSideH: effectiveLeftSideH,
    leftSideY: leftSideTopY,
    rightSideW: effectiveRightSideW,
    rightSideH: effectiveRightSideH,
    rightSideY: rightSideTopY,
    ftrW: effectiveFtrW,
    ftrH: effectiveFtrH,
    footerAlign,
  });

  const padTop = topRailClearance > 0 ? topRailClearance + 20 : 24;
  const padBottom = effectiveFtrH > 0 ? effectiveFtrH + 22 : 24;
  const padLeft = effectiveLeftSideW > 0 ? effectiveLeftSideW + 22 : 24;
  const padRight = effectiveRightSideW > 0 ? effectiveRightSideW + 22 : 24;

  const leftNeedH =
    effectiveLeftSideH > 0
      ? leftSideTopY +
        effectiveLeftSideH +
        (footerAlign === 'left' && effectiveFtrH > 0 ? effectiveFtrH + 34 : 36)
      : 0;
  const rightNeedH =
    effectiveRightSideH > 0
      ? rightSideTopY +
        effectiveRightSideH +
        (footerAlign === 'right' && effectiveFtrH > 0 ? effectiveFtrH + 34 : 36)
      : 0;
  const minHeight = Math.max(leftNeedH, rightNeedH) || undefined;

  return (
    <PanelContext.Provider value={{isCompact, width: rootSize.width}}>
      <div
        ref={rootRef}
        style={minHeight ? {minHeight: `${minHeight}px`} : undefined}
        className={clsxMerge(
          'nb-panel',
          'nb-panel--scooped',
          `nb-panel--title-${titlePlacement}`,
          `nb-panel--hull-surface-${surface}`,
          `nb-panel--hull-outline-${outline}`,
          accentBorder && 'nb-panel--accent',
          className
        )}
        onClick={
          onClick
            ? (event) => {
                event.stopPropagation();
                onClick(event);
              }
            : undefined
        }
        {...rest}
      >
        {hullPath && (
          <svg
            className="nb-panel__svg"
            width={rootSize.width}
            height={rootSize.height}
            viewBox={`0 0 ${rootSize.width} ${rootSize.height}`}
            aria-hidden="true"
          >
            <path className="nb-panel__hull" d={hullPath} />
          </svg>
        )}

        {resolvedTitle && (
          <div
            ref={tabRef}
            className={`nb-panel__tab nb-panel__tab--${titlePlacement}`}
            style={tabTopOffset > 0 ? {top: `${tabTopOffset}px`} : undefined}
          >
            {typeof resolvedTitle === 'string' ? (
              <Text component="span" variant="header5">
                {resolvedTitle}
              </Text>
            ) : (
              resolvedTitle
            )}
          </div>
        )}

        {showHeaderBay && (
          <PanelBayContext.Provider
            value={{bay: 'header', extraOverflowItems: sideOverflowItems}}
          >
            <div
              ref={hdrRef}
              className="nb-panel__bay nb-panel__bay--top-right"
              style={{
                top: `${bodyTop - 1 - outset}px`,
                right: outset > 0 ? `${-outset}px` : undefined,
              }}
            >
              {headerActions}
              {sideOverflowItems.length > 0 && !headerHasActionGroup && (
                <PanelActionGroup
                  items={[]}
                  overflowLabel="More actions"
                  overflowTitle="Actions"
                />
              )}
            </div>
          </PanelBayContext.Provider>
        )}

        {showLeftSide && (
          <div
            ref={leftSideRef}
            className="nb-panel__side nb-panel__side--left"
            style={{
              top: `${leftSideTopY + sidePadY}px`,
              left: outset > 0 ? `${-outset}px` : undefined,
            }}
          >
            {leftSideActions}
          </div>
        )}

        {showRightSide && (
          <div
            ref={rightSideRef}
            className="nb-panel__side nb-panel__side--right"
            style={{
              top: `${rightSideTopY + sidePadY}px`,
              right: outset > 0 ? `${-outset}px` : undefined,
            }}
          >
            {rightSideActions}
          </div>
        )}

        {footerActions && (
          <div
            ref={ftrRef}
            className={
              footerAlign === 'left'
                ? 'nb-panel__bay nb-panel__bay--bottom-left'
                : 'nb-panel__bay nb-panel__bay--bottom-right'
            }
            style={
              outset > 0
                ? {
                    bottom: `${-outset}px`,
                    ...(footerAlign === 'left'
                      ? {left: `${-outset}px`}
                      : {right: `${-outset}px`}),
                  }
                : undefined
            }
          >
            {footerActions}
          </div>
        )}

        <div
          className={clsxMerge('nb-panel__body', panelClassName)}
          style={{
            paddingTop: `${padTop}px`,
            paddingBottom: `${padBottom}px`,
            paddingLeft: `${padLeft}px`,
            paddingRight: `${padRight}px`,
          }}
        >
          {children}
        </div>
      </div>
    </PanelContext.Provider>
  );
};

/**
 * Nebula Panel — the unified container of Nebula 2.0.
 *
 * - **Flat hierarchy mode (zero-overhead CSS fast-path)**: default for nested
 *   module cards (`surface="default | subtle | elevated"`, `outline="50 | 200 | 500 | 700"`).
 * - **Sculpted SVG hull mode (auto-engaged)**: activates automatically when any
 *   carved bay or hull prop is passed (`headerActions`, `leftSideActions`,
 *   `rightSideActions`, `footerActions`, `badge`, `titlePlacement`, `accentBorder`,
 *   `cornerRadius`) or when `scooped` is set. Pair with `PanelActionGroup` for
 *   responsive overflow menus and compliant pill/half-pill button stacking.
 */
export const Panel = (props: PanelProps) => {
  const isSculpted = Boolean(
    props.scooped ||
      props.headerActions ||
      props.leftSideActions ||
      props.rightSideActions ||
      props.footerActions ||
      props.titlePlacement !== undefined ||
      props.accentBorder ||
      props.cornerRadius !== undefined ||
      props.bayOutset !== undefined
  );

  if (isSculpted) {
    return <SculptedPanel {...props} />;
  }

  const {
    children,
    title,
    renderTitle,
    renderActions,
    panelClassName,
    className,
    surface,
    outline,
    onClick,
    scooped,
    titlePlacement,
    headerActions,
    leftSideActions,
    rightSideActions,
    collapseSideActions,
    footerActions,
    footerAlign,
    accentBorder,
    dockGap,
    bayOutset,
    cornerRadius,
    ...rest
  } = props;
  void [
    scooped,
    titlePlacement,
    headerActions,
    leftSideActions,
    rightSideActions,
    collapseSideActions,
    footerActions,
    footerAlign,
    accentBorder,
    dockGap,
    bayOutset,
    cornerRadius,
  ];

  const resolvedTitle = title ?? renderTitle;

  return (
    <div className={clsxMerge('nb-panel', className)}>
      {Boolean(resolvedTitle) && (
        <div className="nb-panel__title">
          {typeof resolvedTitle === 'string' ? (
            <Text component="h6" variant="header6">
              {resolvedTitle}
            </Text>
          ) : (
            resolvedTitle
          )}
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
