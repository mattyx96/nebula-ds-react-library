import {
  Children,
  createContext,
  isValidElement,
  type ComponentPropsWithRef,
  type FormEventHandler,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useLayoutEffect,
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
  /** Optional `@heroicons/react` icon element (rendered on the left side of the button, or as the icon when `iconOnly` is set). */
  icon?: ReactNode;
  /** Optional `@heroicons/react` icon element rendered on the right side of the button. */
  rightIcon?: ReactNode;
  /** Nebula button emphasis variant. */
  variant?: 'filled' | 'outlined' | 'standard' | 'text';
  /** Explicit rounded corner override (used on vertical stacks; horizontal stacks enforce pill/half-pill rules). */
  rounded?: 'Default' | 'R' | 'L';
  /** Render as an `IconButton` when an icon is provided. */
  iconOnly?: boolean;
  /** Native button type (e.g. `'submit'` inside `<Panel as="form">`). Defaults to `'button'`. */
  type?: 'button' | 'submit' | 'reset';
  /** Disables the action button or menu entry. */
  disabled?: boolean;
  /** Click handler invoked directly or via the responsive overflow menu. */
  onClick?: () => void;
}

const PANEL_SM_BREAKPOINT = 768;

type PanelContextValue = {
  isCompact: boolean;
  width: number;
  parentSurface: NonNullable<PanelProps['surface']> | null;
  panelSize: NonNullable<PanelProps['size']>;
};

const PanelContext = createContext<PanelContextValue>({
  isCompact: false,
  width: 0,
  parentSurface: null,
  panelSize: 'M',
});

const PANEL_SIZE_PRESETS: Record<
  NonNullable<PanelProps['size']>,
  {
    dockGap: number;
    radiusScale: number;
    bodyPad: number;
    bodyPadX: number;
    compactBodyPadX: number;
    railPad: number;
    titleVariant: 'header4' | 'header5' | 'header6';
  }
> = {
  L: {dockGap: 12, radiusScale: 1, bodyPad: 24, bodyPadX: 16, compactBodyPadX: 12, railPad: 20, titleVariant: 'header4'},
  M: {dockGap: 8, radiusScale: 0.72, bodyPad: 16, bodyPadX: 16, compactBodyPadX: 16, railPad: 16, titleVariant: 'header5'},
  S: {dockGap: 6, radiusScale: 0.55, bodyPad: 14, bodyPadX: 14, compactBodyPadX: 14, railPad: 14, titleVariant: 'header6'},
};

const PANEL_SURFACE_PRESETS: Record<
  NonNullable<PanelProps['surface']>,
  {
    outline: NonNullable<PanelProps['outline']>;
    size: NonNullable<PanelProps['size']>;
  }
> = {
  elevated: {outline: '500', size: 'L'},
  default: {outline: '200', size: 'M'},
  subtle: {outline: '200', size: 'S'},
};

const resolveDefaultSurface = (
  parentSurface: NonNullable<PanelProps['surface']> | null
): NonNullable<PanelProps['surface']> => {
  if (parentSurface === 'elevated') return 'default';
  if (parentSurface === 'default' || parentSurface === 'subtle') return 'subtle';
  return 'default';
};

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
  /**
   * Secondary actions that always live inside the three-dots overflow menu/sheet.
   * Merged with any compact-collapsed `items` and folded side actions so there is
   * never more than one three-dots trigger in a bay.
   */
  overflowItems?: PanelActionItem[];
  /** Layout direction: `'horizontal'` for header/footer bays, `'vertical'` for left/right flanks. */
  orientation?: 'horizontal' | 'vertical';
  /** Horizontal LCARS stacking silhouette (`- - >`, `< - -`, or `< - - >`). */
  stackShape?: PanelStackShape;
  /** Optional button size override (`'L' | 'M' | 'S'`). Defaults to `'M'` inside `size="L"` panels and `'S'` inside `size="M"` / `"S"` panels. */
  size?: 'S' | 'M' | 'L';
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
    overflowItems: alwaysOverflowItems = [],
    orientation = 'horizontal',
    stackShape = 'half-right',
    size,
    compactMax = orientation === 'vertical' ? 2 : 1,
    overflowLabel = 'More actions',
    overflowTitle = 'More actions',
  } = props;
  const {isCompact, panelSize} = useContext(PanelContext);
  const resolvedButtonSize = size ?? (panelSize === 'L' ? 'M' : 'S');
  const {bay, extraOverflowItems} = useContext(PanelBayContext);
  const injectedOverflow = bay === 'header' ? extraOverflowItems : [];

  if (items.length === 0 && alwaysOverflowItems.length === 0 && injectedOverflow.length === 0) {
    return null;
  }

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
  const overflowItems = [
    ...baseOverflowItems,
    ...alwaysOverflowItems,
    ...injectedOverflow,
  ];

  const menuItems: MenuItem[] = overflowItems.map((item) => {
    const menuIcon = item.icon ?? item.rightIcon;
    return {
      value: item.id,
      text: item.label,
      disabled: item.disabled,
      leftIcon: menuIcon ? (
        <span className="nb-panel-action-group__menu-icon">{menuIcon}</span>
      ) : undefined,
      onSelect: () => item.onClick?.(),
    };
  });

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
      size={resolvedButtonSize}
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
              type={item.type ?? 'button'}
              disabled={item.disabled}
              size={resolvedButtonSize}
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
            type={item.type ?? 'button'}
            disabled={item.disabled}
            size={resolvedButtonSize}
            variant={item.variant ?? 'standard'}
            rounded={resolvedRounded}
            leftIcon={item.icon}
            rightIcon={item.rightIcon}
            text={item.label}
            onClick={item.onClick}
          />
        );
      })}

      {!overflowBefore && overflowMenu}
    </div>
  );
};

type DivElementProps = Omit<ComponentPropsWithRef<'div'>, 'title' | 'onSubmit'>;

interface PanelPropsBase
  extends DivElementProps,
    VariantProps<typeof panelVariants> {}

export interface PanelProps extends PanelPropsBase {
  /**
   * Semantic root element (`'div' | 'section' | 'article' | 'form'`).
   * Passing `as="form"` (or `onSubmit`) wraps both body content and `footerActions`
   * in a native `<form>` so footer submit buttons submit the panel natively.
   */
  as?: 'div' | 'section' | 'article' | 'form';
  /** Form submit handler (auto-renders the panel root as `<form>` when provided). */
  onSubmit?: FormEventHandler<HTMLFormElement>;
  /**
   * Makes the entire panel a clickable, keyboard-accessible interactive surface
   * (`role="button"`, `tabIndex={0}`, hover/focus ring). Use for selectable cards
   * instead of putting a text `Button` inside a static panel.
   */
  interactive?: boolean;
  /**
   * Optional title for the panel.
   * String titles automatically follow the `size` preset (`header4` for `L`,
   * `header5` for `M`, `header6` for `S`), identically in both scooped and flat modes.
   */
  title?: ReactNode;
  /** @deprecated Prefer `title`. Optional title node rendered above a flat panel body. */
  renderTitle?: ReactNode;
  /** Optional inline action row rendered below `children` inside a flat panel. For sculpted panels, use `footerActions`. */
  renderActions?: ReactNode;
  /**
   * Render using the sculpted SVG hull (default `true`).
   * Pass `scooped={false}` (or `flat`) to opt into the zero-overhead flat CSS hierarchy card.
   */
  scooped?: boolean;
  /**
   * Opt into the zero-overhead flat CSS hierarchy card (alias for `scooped={false}`).
   */
  flat?: boolean;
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
  /** Air gap in px between the carved hull walls and docked bays (defaults to the active `size` preset: `12` for `L`, `8` for `M`, `6` for `S`). */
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

/**
 * Measure layout border-box size immune to ancestor CSS transforms/scales
 * (e.g. Dialog zoom-in animation), falling back to getBoundingClientRect()
 * for test environments like jsdom where offsetWidth/offsetHeight are 0.
 */
const measureElement = (el: HTMLElement): BoxSize => {
  if (el.offsetWidth > 0 || el.offsetHeight > 0) {
    return {width: el.offsetWidth, height: el.offsetHeight};
  }
  const rect = el.getBoundingClientRect();
  return {width: Math.round(rect.width), height: Math.round(rect.height)};
};

const observeBorderBox = (ro: ResizeObserver, el: HTMLElement) => {
  try {
    ro.observe(el, {box: 'border-box'});
  } catch {
    ro.observe(el);
  }
};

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
    as,
    onSubmit,
    interactive = false,
    title,
    renderTitle,
    renderActions,
    scooped,
    flat,
    titlePlacement = 'outside',
    children,
    headerActions,
    leftSideActions,
    rightSideActions,
    collapseSideActions = true,
    footerActions,
    footerAlign = 'right',
    accentBorder = false,
    dockGap,
    bayOutset = 0,
    cornerRadius,
    surface = 'default',
    outline = '200',
    size = 'M',
    panelClassName,
    className,
    style,
    onClick,
    onKeyDown,
    ...rest
  } = props;
  void renderActions;
  void scooped;
  void flat;

  const isForm = as === 'form' || Boolean(onSubmit);
  const RootTag = (isForm ? 'form' : (as ?? 'div')) as 'div';

  const sizePreset = PANEL_SIZE_PRESETS[size ?? 'M'];
  const titleVariant = sizePreset.titleVariant;
  const resolvedDockGap = dockGap ?? sizePreset.dockGap;
  const resolvedTitle = title ?? renderTitle;

  const rootRef = useRef<HTMLDivElement>(null);
  const tabRef = useRef<HTMLDivElement>(null);
  const hdrRef = useRef<HTMLDivElement>(null);
  const leftSideRef = useRef<HTMLDivElement>(null);
  const rightSideRef = useRef<HTMLDivElement>(null);
  const ftrRef = useRef<HTMLDivElement>(null);

  const [metrics, setMetrics] = useState<{
    root: BoxSize;
    tab: BoxSize;
    hdr: BoxSize;
    leftSide: BoxSize;
    rightSide: BoxSize;
    ftr: BoxSize;
    radius: number;
    measured: boolean;
  }>({
    root: {width: 0, height: 0},
    tab: {width: 0, height: 0},
    hdr: {width: 0, height: 0},
    leftSide: {width: 0, height: 0},
    rightSide: {width: 0, height: 0},
    ftr: {width: 0, height: 0},
    radius: DEFAULT_PANEL_SCOOP_RADIUS,
    measured: false,
  });

  const {
    root: rootSize,
    tab: tabSize,
    hdr: hdrSize,
    leftSide: leftSideSize,
    rightSide: rightSideSize,
    ftr: ftrSize,
    radius,
    measured,
  } = metrics;

  const sameBox = (a: BoxSize, b: BoxSize) => a.width === b.width && a.height === b.height;

  const outset = Math.max(0, bayOutset);
  const isCompact = rootSize.width > 0 && rootSize.width < 640;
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

  useLayoutEffect(() => {
    const readAll = () => {
      const nextRoot = rootRef.current ? measureElement(rootRef.current) : {width: 0, height: 0};
      const nextTab = tabRef.current ? measureElement(tabRef.current) : {width: 0, height: 0};
      const nextHdr = hdrRef.current ? measureElement(hdrRef.current) : {width: 0, height: 0};
      const nextLeft = leftSideRef.current ? measureElement(leftSideRef.current) : {width: 0, height: 0};
      const nextRight = rightSideRef.current ? measureElement(rightSideRef.current) : {width: 0, height: 0};
      const nextFtr = ftrRef.current ? measureElement(ftrRef.current) : {width: 0, height: 0};
      const nextRadius = readPanelScoopRadius(rootRef.current);

      setMetrics((prev) => {
        if (
          prev.measured &&
          prev.radius === nextRadius &&
          sameBox(prev.root, nextRoot) &&
          sameBox(prev.tab, nextTab) &&
          sameBox(prev.hdr, nextHdr) &&
          sameBox(prev.leftSide, nextLeft) &&
          sameBox(prev.rightSide, nextRight) &&
          sameBox(prev.ftr, nextFtr)
        ) {
          return prev;
        }
        return {
          root: nextRoot,
          tab: nextTab,
          hdr: nextHdr,
          leftSide: nextLeft,
          rightSide: nextRight,
          ftr: nextFtr,
          radius: nextRadius,
          measured: true,
        };
      });
    };

    readAll();

    let rafId = 0;
    const scheduleRead = () => {
      if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
        readAll();
        return;
      }
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        readAll();
      });
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleRead);
      const nodes = [
        rootRef.current,
        tabRef.current,
        hdrRef.current,
        leftSideRef.current,
        rightSideRef.current,
        ftrRef.current,
      ];
      nodes.forEach((node) => {
        if (node) observeBorderBox(ro!, node);
      });
    }

    const syncRadius = () => scheduleRead();
    window.addEventListener('nb-custom-theme-change', syncRadius);

    let mo: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined') {
      mo = new MutationObserver(syncRadius);
      mo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-nb-style', 'data-nb-theme'],
      });
    }

    return () => {
      if (rafId && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
      ro?.disconnect();
      mo?.disconnect();
      window.removeEventListener('nb-custom-theme-change', syncRadius);
    };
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
        : tabSize.width + resolvedDockGap + 8
      : 0;

  const effectiveHdrW =
    hasHdr && hdrSize.width > 0 ? Math.max(0, hdrSize.width - outset) + resolvedDockGap : 0;
  const effectiveHdrH =
    hasHdr && hdrSize.height > 0 ? Math.max(0, hdrSize.height - outset) + resolvedDockGap : 0;

  const minHorizontalGap = titlePlacement === 'outside' ? 56 : 36;
  const sameRowHeader =
    !hasTitle ||
    !hasHdr ||
    rootSize.width === 0 ||
    effectiveTabW + effectiveHdrW + minHorizontalGap <= rootSize.width;

  const tabTopOffset =
    titlePlacement === 'outside' && hasTitle
      ? hasHdr && sameRowHeader && hdrSize.height > 0
        ? Math.max(0, Math.round((hdrSize.height - tabSize.height) / 2) - outset)
        : 6
      : 0;
  const naturalTabH =
    hasTitle && tabSize.height > 0
      ? tabTopOffset + tabSize.height + (tabTopOffset > 0 ? Math.min(8, tabTopOffset + 2) : 10)
      : 0;
  const effectiveTabH =
    titlePlacement === 'outside' && hasHdr && sameRowHeader && effectiveHdrH > 0
      ? Math.max(naturalTabH, effectiveHdrH)
      : naturalTabH;

  const bodyTop = hasTitle && hasHdr && !sameRowHeader ? effectiveTabH + 1 : 1;

  const effectiveFtrW =
    footerActions && ftrSize.width > 0 ? Math.max(0, ftrSize.width - outset) + resolvedDockGap : 0;
  const effectiveFtrH =
    footerActions && ftrSize.height > 0 ? Math.max(0, ftrSize.height - outset) + resolvedDockGap : 0;

  const topRailClearance =
    hasTitle && hasHdr && !sameRowHeader
      ? effectiveTabH + effectiveHdrH
      : Math.max(effectiveTabH, effectiveHdrH);

  const effectiveRadius = cornerRadius ?? Math.round(radius * sizePreset.radiusScale);
  const strokeWidth = accentBorder || outline === '500' || outline === '700' ? 2 : 1;

  const sidePadY = resolvedDockGap;
  const hasTopLeftBay = titlePlacement === 'outside' && hasTitle && sameRowHeader;
  const hasTopRightBay = hasHdr;

  const effectiveLeftSideW =
    showLeftSide && leftSideSize.width > 0
      ? Math.max(0, leftSideSize.width - outset) + resolvedDockGap
      : 0;
  const effectiveLeftSideH =
    showLeftSide && leftSideSize.height > 0 ? leftSideSize.height + sidePadY * 2 : 0;

  const effectiveRightSideW =
    showRightSide && rightSideSize.width > 0
      ? Math.max(0, rightSideSize.width - outset) + resolvedDockGap
      : 0;
  const effectiveRightSideH =
    showRightSide && rightSideSize.height > 0 ? rightSideSize.height + sidePadY * 2 : 0;

  // Match panelHull.ts vertical clearance math so the DOM flank bay never drifts
  // above the clamped SVG hull bay at higher corner radii (16..24px).
  const clampedBaseR = Math.max(0, Math.min(24, effectiveRadius));
  const tlCornerR = hasTopLeftBay
    ? Math.min(clampedBaseR, effectiveTabW * 0.4, effectiveTabH * 0.45)
    : clampedBaseR;
  const trCornerR = hasTopRightBay
    ? Math.min(clampedBaseR, effectiveHdrW * 0.4, effectiveHdrH * 0.45)
    : clampedBaseR;
  const maxLeftR =
    effectiveLeftSideW > 0 ? Math.min(clampedBaseR, effectiveLeftSideW * 0.4) : 0;
  const maxRightR =
    effectiveRightSideW > 0 ? Math.min(clampedBaseR, effectiveRightSideW * 0.4) : 0;
  const leftEdgeTopEnd = bodyTop + (hasTopLeftBay ? effectiveTabH + tlCornerR : clampedBaseR);
  const rightEdgeTopEnd = bodyTop + (hasTopRightBay ? effectiveHdrH + trCornerR : clampedBaseR);
  const hullClearancePad = 6;

  const leftSideTopY = Math.max(
    leftEdgeTopEnd + maxLeftR + hullClearancePad,
    topRailClearance + (hasTopLeftBay ? 34 : 18)
  );
  const rightSideTopY = Math.max(
    rightEdgeTopEnd + maxRightR + hullClearancePad,
    topRailClearance + (hasTopRightBay ? 34 : 18)
  );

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

  const horizontalPad = isCompact ? sizePreset.compactBodyPadX : sizePreset.bodyPadX;
  const padTop = topRailClearance > 0 ? topRailClearance + sizePreset.railPad : sizePreset.bodyPad;
  const padBottom = effectiveFtrH > 0 ? effectiveFtrH + sizePreset.railPad + 8 : sizePreset.bodyPad;
  const padLeft = effectiveLeftSideW > 0 ? effectiveLeftSideW + sizePreset.railPad + 2 : horizontalPad;
  const padRight = effectiveRightSideW > 0 ? effectiveRightSideW + sizePreset.railPad + 2 : horizontalPad;

  const ftrCornerR =
    effectiveFtrW > 20 && effectiveFtrH > 20
      ? Math.min(clampedBaseR, effectiveFtrW * 0.4, effectiveFtrH * 0.45)
      : 0;

  const leftNeedH =
    effectiveLeftSideH > 0
      ? leftSideTopY +
        effectiveLeftSideH +
        (footerAlign === 'left' && effectiveFtrH > 0
          ? Math.max(effectiveFtrH + 34, effectiveFtrH + ftrCornerR + maxLeftR + hullClearancePad)
          : Math.max(36, clampedBaseR + maxLeftR + hullClearancePad)) +
        strokeWidth
      : 0;
  const rightNeedH =
    effectiveRightSideH > 0
      ? rightSideTopY +
        effectiveRightSideH +
        (footerAlign === 'right' && effectiveFtrH > 0
          ? Math.max(effectiveFtrH + 34, effectiveFtrH + ftrCornerR + maxRightR + hullClearancePad)
          : Math.max(36, clampedBaseR + maxRightR + hullClearancePad)) +
        strokeWidth
      : 0;
  const topNeedH =
    topRailClearance > 0
      ? topRailClearance + effectiveFtrH + Math.max(36, effectiveRadius * 2)
      : 0;
  const minHeight = Math.max(leftNeedH, rightNeedH, topNeedH) || undefined;

  // Keep rootSize synced to the true border-box whenever bay measurements
  // change computed padding/minHeight (padding changes do not alter content-box).
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const nextRoot = measureElement(el);
    setMetrics((prev) =>
      sameBox(prev.root, nextRoot) ? prev : {...prev, root: nextRoot}
    );
  }, [padTop, padBottom, padLeft, padRight, minHeight]);

  return (
    <PanelContext.Provider
      value={{
        isCompact,
        width: rootSize.width,
        parentSurface: surface ?? 'default',
        panelSize: size ?? 'M',
      }}
    >
      <RootTag
        ref={rootRef}
        data-nb-measured={measured && hullPath ? 'true' : 'false'}
        className={clsxMerge(
          'nb-panel',
          'nb-panel--scooped',
          `nb-panel--title-${titlePlacement}`,
          `nb-panel--hull-surface-${surface}`,
          `nb-panel--hull-outline-${outline}`,
          `nb-panel--hull-size-${size ?? 'M'}`,
          accentBorder && 'nb-panel--accent',
          interactive && !isForm && 'nb-panel--interactive',
          className
        )}
        role={interactive && !isForm ? 'button' : rest.role}
        tabIndex={interactive && !isForm ? (rest.tabIndex ?? 0) : rest.tabIndex}
        onSubmit={isForm ? (onSubmit as unknown as FormEventHandler<HTMLDivElement>) : undefined}
        onClick={
          onClick
            ? (event) => {
                event.stopPropagation();
                onClick(event);
              }
            : undefined
        }
        onKeyDown={
          interactive && !isForm
            ? (event: KeyboardEvent<HTMLDivElement>) => {
                onKeyDown?.(event);
                if (event.defaultPrevented) return;
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onClick?.(event as unknown as Parameters<NonNullable<typeof onClick>>[0]);
                }
              }
            : onKeyDown
        }
        {...rest}
        style={{
          ...(minHeight ? {minHeight: `${minHeight}px`} : undefined),
          paddingTop: `${padTop}px`,
          paddingBottom: `${padBottom}px`,
          paddingLeft: `${padLeft}px`,
          paddingRight: `${padRight}px`,
          ...style,
        }}
      >
        {hullPath && (
          <svg
            className="nb-panel__svg"
            width={rootSize.width}
            height={rootSize.height}
            viewBox={`0 0 ${rootSize.width} ${rootSize.height}`}
            preserveAspectRatio="none"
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
              <Text component="span" variant={titleVariant}>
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

        <div className={clsxMerge('nb-panel__body', panelClassName)}>
          {children}
        </div>
      </RootTag>
    </PanelContext.Provider>
  );
};

/**
 * Nebula Panel — the unified container of Nebula 2.0.
 *
 * `surface` is the single hierarchy tier prop; outline, concentric size
 * (`dockGap`, scoop/corner radius, body padding), title scale, and
 * `PanelActionGroup` button size all follow automatically (and any individual
 * prop can still be overridden):
 * - **`surface="elevated"`** (outer shell / focal container): `outline="500"`,
 *   `size="L"`, `header4` title, `M` action buttons, `100%` scoop radius.
 * - **`surface="default"`** (default — no prop needed): `outline="200"`,
 *   `size="M"`, `header5` title, `S` action buttons, `72%` concentric radius.
 * - **`surface="subtle"`** (recessed well / callout): `outline="200"`,
 *   `size="S"`, `header6` title, `S` action buttons, `55%` concentric radius.
 *
 * Nesting automatically steps down (`elevated → default → subtle`) whenever a
 * child `Panel` omits `surface`. Geometry (`scooped={true}` default vs
 * `scooped={false}` / `flat`) is decoupled from surface hierarchy.
 */
export const Panel = (props: PanelProps) => {
  const {parentSurface} = useContext(PanelContext);
  const resolvedSurface = props.surface ?? resolveDefaultSurface(parentSurface);
  const surfacePreset = PANEL_SURFACE_PRESETS[resolvedSurface];
  const resolvedOutline = props.outline ?? surfacePreset.outline;
  const resolvedSize = props.size ?? surfacePreset.size;
  const isSculpted = !props.flat && props.scooped !== false;

  if (isSculpted) {
    return (
      <SculptedPanel
        {...props}
        surface={resolvedSurface}
        outline={resolvedOutline}
        size={resolvedSize}
      />
    );
  }

  const {
    as,
    onSubmit,
    interactive = false,
    children,
    title,
    renderTitle,
    renderActions,
    panelClassName,
    className,
    surface,
    outline,
    size,
    onClick,
    onKeyDown,
    scooped,
    flat,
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
    surface,
    outline,
    size,
    scooped,
    flat,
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
  const isForm = as === 'form' || Boolean(onSubmit);
  const OuterTag = (isForm ? 'form' : (as ?? 'div')) as 'div';

  return (
    <PanelContext.Provider
      value={{
        isCompact: false,
        width: 0,
        parentSurface: resolvedSurface,
        panelSize: resolvedSize,
      }}
    >
      <OuterTag
        className={clsxMerge('nb-panel', className)}
        onSubmit={isForm ? (onSubmit as unknown as FormEventHandler<HTMLDivElement>) : undefined}
      >
        {Boolean(resolvedTitle) && (
          <div className="nb-panel__title">
            {typeof resolvedTitle === 'string' ? (
              <Text component="span" variant={PANEL_SIZE_PRESETS[resolvedSize].titleVariant}>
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
              surface: resolvedSurface,
              outline: resolvedOutline,
              size: resolvedSize,
            }),
            interactive && !isForm && 'nb-panel--interactive',
            panelClassName
          )}
          role={interactive && !isForm ? 'button' : rest.role}
          tabIndex={interactive && !isForm ? (rest.tabIndex ?? 0) : rest.tabIndex}
          onClick={
            onClick
              ? (event) => {
                  event.stopPropagation();
                  onClick(event);
                }
              : undefined
          }
          onKeyDown={
            interactive && !isForm
              ? (event: KeyboardEvent<HTMLDivElement>) => {
                  onKeyDown?.(event);
                  if (event.defaultPrevented) return;
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onClick?.(event as unknown as Parameters<NonNullable<typeof onClick>>[0]);
                  }
                }
              : onKeyDown
          }
          {...rest}
        >
          {Boolean(children) && children}
          {Boolean(renderActions) && renderActions}
        </div>
      </OuterTag>
    </PanelContext.Provider>
  );
};

/** @deprecated Use `Panel` — historical alias. */
export const Paper = Panel;

/** @deprecated Use `PanelProps`. */
export type PaperProps = PanelProps;
