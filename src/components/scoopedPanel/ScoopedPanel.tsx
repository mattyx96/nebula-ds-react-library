import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {EllipsisHorizontalIcon, EllipsisVerticalIcon} from '@heroicons/react/24/solid';
import {clsxMerge} from '../../common/utils/classNameUtils';
import {Button} from '../button/Button.tsx';
import {IconButton} from '../button/IconButton.tsx';
import {Menu} from '../menu/Menu.tsx';
import type {MenuItem} from '../../common/types';
import './ScoopedPanel.css';

export type ScoopTitlePlacement = 'outside' | 'inside';
export type ScoopFooterAlign = 'right' | 'left';
export type ScoopStackShape = 'half-right' | 'half-left' | 'pill';

export interface ScoopActionItem {
  /** Stable unique identifier for the action. */
  id: string;
  /** Accessible and visible label for the action. */
  label: string;
  /** Optional `@heroicons/react` icon element. */
  icon?: ReactNode;
  /** Nebula button emphasis variant. */
  variant?: 'filled' | 'outlined' | 'standard' | 'text';
  /** Explicit rounded corner override (used on vertical stacks; horizontal stacks enforce pill/half-pill rules). */
  rounded?: 'Default' | 'R' | 'L' | 'RTop' | 'RBottom' | 'LTop' | 'LBottom';
  /** Render as an `IconButton` when an icon is provided. */
  iconOnly?: boolean;
  /** Click handler invoked directly or via the responsive overflow menu. */
  onClick?: () => void;
}

type ScoopedPanelContextValue = {
  isCompact: boolean;
  width: number;
};

const ScoopedPanelContext = createContext<ScoopedPanelContextValue>({
  isCompact: false,
  width: 0,
});

export interface ScoopActionGroupProps {
  /** Action definitions rendered inside the bay. */
  items: ScoopActionItem[];
  /** Layout direction: `'horizontal'` for header/footer bays, `'vertical'` for left/right flanks. */
  orientation?: 'horizontal' | 'vertical';
  /** Horizontal LCARS stacking silhouette (`- - >`, `< - -`, or `< - - >`). */
  stackShape?: ScoopStackShape;
  /** Maximum visible actions before collapsing extras into the three-dots overflow menu on compact widths. */
  compactMax?: number;
  /** Accessible label for the overflow menu trigger button. */
  overflowLabel?: string;
  /** Title shown inside the mobile bottom Sheet when the overflow menu opens. */
  overflowTitle?: string;
}

/**
 * Responsive action bar for `ScoopedPanel` bays:
 * - On desktop/wide containers, renders all `items`.
 * - On compact/mobile containers (`panelWidth < 560px`), keeps `compactMax`
 *   item(s) visible and collapses the rest into a three-dots overflow `Menu`
 *   (which adapts to a bottom `Sheet` on mobile).
 * - Enforces Nebula's horizontal pill (`< - - >`) or half-pill (`- - >` / `< - -`)
 *   stacking grammar in both expanded and collapsed states.
 */
export const ScoopActionGroup = (props: ScoopActionGroupProps) => {
  const {
    items,
    orientation = 'horizontal',
    stackShape = 'half-right',
    compactMax = orientation === 'vertical' ? 2 : 1,
    overflowLabel = 'More actions',
    overflowTitle = 'More actions',
  } = props;
  const {isCompact} = useContext(ScoopedPanelContext);

  if (items.length === 0) return null;

  const shouldCollapse = isCompact && items.length > compactMax;
  const collapseToEnd = orientation === 'horizontal' && stackShape === 'half-right';
  const visibleItems = shouldCollapse
    ? collapseToEnd
      ? items.slice(items.length - compactMax)
      : items.slice(0, compactMax)
    : items;
  const overflowItems = shouldCollapse
    ? collapseToEnd
      ? items.slice(0, items.length - compactMax)
      : items.slice(compactMax)
    : [];

  const menuItems: MenuItem[] = overflowItems.map((item) => ({
    value: item.id,
    text: item.label,
    leftIcon: item.icon ? <span className="nb-scoop-action-group__menu-icon">{item.icon}</span> : undefined,
    onSelect: () => item.onClick?.(),
  }));

  const hasOverflow = overflowItems.length > 0;
  const overflowBefore = hasOverflow && collapseToEnd;
  const totalHorizontalSlots = visibleItems.length + (hasOverflow ? 1 : 0);

  const resolveHorizontalRounded = (
    slotIndex: number
  ): NonNullable<ScoopActionItem['rounded']> => {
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
    <Menu
      size="S"
      variant="standard"
      rounded={overflowRounded}
      align="end"
      title={overflowTitle}
      ariaLabel={overflowLabel}
      triggerClassName="nb-scoop-action-group__more"
      trigger={
        <>
          {orientation === 'vertical' ? (
            <EllipsisVerticalIcon width={18} height={18} aria-hidden="true"/>
          ) : (
            <EllipsisHorizontalIcon width={18} height={18} aria-hidden="true"/>
          )}
          <span className="nb-scoop-action-group__sr-only">{overflowLabel}</span>
        </>
      }
      items={menuItems}
    />
  ) : null;

  return (
    <div
      className={
        orientation === 'vertical'
          ? 'nb-scooped-panel__side-stack'
          : 'nb-scooped-panel__bay-row'
      }
    >
      {overflowBefore && overflowMenu}

      {visibleItems.map((item, idx) => {
        const slotIndex = overflowBefore ? idx + 1 : idx;
        const resolvedRounded =
          orientation === 'horizontal'
            ? resolveHorizontalRounded(slotIndex)
            : (item.rounded ?? 'Default');

        return item.iconOnly && item.icon ? (
          <IconButton
            key={item.id}
            size="S"
            variant={item.variant ?? 'standard'}
            rounded={resolvedRounded}
            icon={item.icon}
            aria-label={item.label}
            title={item.label}
            onClick={item.onClick}
          />
        ) : (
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

export interface ScoopedPanelProps {
  /** Optional title rendered on the top-left rail (shares the top row with `headerActions` whenever width allows). */
  tabTitle?: ReactNode;
  /**
   * How the title shapes the top-left of the SVG hull:
   * - `'outside'` (default): title sits outside the hull in a carved concave bay, treated symmetrically with action bays.
   * - `'inside'`: hull roof stays at full top height across the title and cuts only around `headerActions`.
   */
  titlePlacement?: ScoopTitlePlacement;
  /** Optional compact status badge rendered beside `tabTitle`. */
  badge?: string;
  /** Main panel or page content. */
  children: ReactNode;
  /** Top-right header actions bay. */
  headerActions?: ReactNode;
  /** Lateral side actions carved into the left vertical flank. */
  leftSideActions?: ReactNode;
  /** Lateral side actions carved into the right vertical flank. */
  rightSideActions?: ReactNode;
  /** Bottom footer actions bay. */
  footerActions?: ReactNode;
  /** Which bottom corner hosts `footerActions` (default `'right'`). */
  footerAlign?: ScoopFooterAlign;
  /** Emphasize the continuous SVG hull border in `--nb-primary-500`. */
  accentBorder?: boolean;
  /** Air gap in px between the carved hull walls and docked bays. */
  dockGap?: number;
  /**
   * Explicit corner radius in px shared by all outer corners, scoop shoulders,
   * and concave fillets. Defaults to the active style's `--nb-scoop-base-r` token.
   */
  cornerRadius?: number;
  /** Optional extra CSS class on the root container. */
  className?: string;
}

type BoxSize = {width: number; height: number};

const DEFAULT_RADIUS = 14;

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

const readScoopRadius = (el: HTMLElement | null): number => {
  if (!el || typeof window === 'undefined') return DEFAULT_RADIUS;
  const raw = parseFloat(window.getComputedStyle(el).getPropertyValue('--nb-scoop-base-r'));
  return Number.isFinite(raw) ? raw : DEFAULT_RADIUS;
};

/**
 * Generates a single closed, mathematically tangential SVG path for Nebula's
 * unified ScoopedPanel hull where every outer corner, convex scoop shoulder,
 * and concave inner fillet shares the exact same unified compass radius.
 */
function buildUnifiedScoopedHull(opts: {
  width: number;
  height: number;
  strokeWidth: number;
  radius: number;
  titlePlacement: ScoopTitlePlacement;
  sameRowHeader: boolean;
  hasTitle: boolean;
  tabW: number;
  tabH: number;
  hdrW: number;
  hdrH: number;
  leftSideW: number;
  leftSideH: number;
  leftSideY: number;
  rightSideW: number;
  rightSideH: number;
  rightSideY: number;
  ftrW: number;
  ftrH: number;
  footerAlign: ScoopFooterAlign;
}): string {
  const {
    width,
    height,
    strokeWidth,
    radius,
    titlePlacement,
    sameRowHeader,
    hasTitle,
    tabW,
    tabH,
    hdrW,
    hdrH,
    leftSideW,
    leftSideH,
    leftSideY,
    rightSideW,
    rightSideH,
    rightSideY,
    ftrW,
    ftrH,
    footerAlign,
  } = opts;

  if (width < 48 || height < 48) return '';

  const p = strokeWidth / 2;
  const L = p;
  const T = p;
  const R = width - p;
  const B = height - p;
  const innerW = R - L;

  const baseR = clamp(radius, 0, 24);

  const hasHdr = hdrW > 12 && hdrH > 12;
  const hasFtr = ftrW > 12 && ftrH > 12;
  const hasLeftSide = leftSideW > 12 && leftSideH > 12;
  const hasRightSide = rightSideW > 12 && rightSideH > 12;

  const isInsideStacked = hasTitle && titlePlacement === 'inside' && hasHdr && !sameRowHeader;
  const isOutsideScoopSameRow = hasTitle && titlePlacement === 'outside' && sameRowHeader;
  const isOutsideStacked = hasTitle && titlePlacement === 'outside' && !sameRowHeader;

  const bodyTop = isInsideStacked || isOutsideStacked ? T + tabH : T;
  const bodyH = B - bodyTop;

  const sharedTopBayH = isOutsideScoopSameRow && hasHdr ? Math.max(tabH, hdrH) : tabH;
  const rawTLW = isOutsideScoopSameRow ? tabW : 0;
  const rawTLH = isOutsideScoopSameRow ? sharedTopBayH : 0;

  const rawTRW = hasHdr ? hdrW : 0;
  const rawTRH = hasHdr ? (isOutsideScoopSameRow ? sharedTopBayH : hdrH) : 0;

  const bothTopBays = rawTLW > 12 && rawTRW > 12;
  const maxTopW = Math.max(0, innerW - 48);

  const cTLW = rawTLW > 12 ? clamp(rawTLW, 0, maxTopW) : 0;
  const cTLH = rawTLH > 12 ? clamp(rawTLH, 0, Math.max(0, bodyH - baseR - 40)) : 0;
  const rTL = cTLW > 20 && cTLH > 20 ? Math.min(baseR, cTLW * 0.4, cTLH * 0.45) : 0;
  const drawTLBay = cTLW > 20 && cTLH > 20 && (!bothTopBays || cTLW + rawTRW + 44 <= innerW);

  const cTRW = rawTRW > 12 ? clamp(rawTRW, 0, maxTopW) : 0;
  const cTRH = rawTRH > 12 ? clamp(rawTRH, 0, Math.max(0, bodyH - baseR - 40)) : 0;
  const rTR = cTRW > 20 && cTRH > 20 ? Math.min(baseR, cTRW * 0.4, cTRH * 0.45) : 0;
  const drawTRBay = cTRW > 20 && cTRH > 20 && (!bothTopBays || cTRW + rawTLW + 44 <= innerW);

  const cTabW = isInsideStacked ? clamp(tabW, 64, Math.max(64, innerW - baseR - 36)) : 0;
  const rTab = isInsideStacked ? Math.min(baseR, tabH * 0.45, cTabW * 0.25) : 0;

  const cFtrW = hasFtr ? clamp(ftrW, 0, Math.max(0, innerW - baseR - 44)) : 0;
  const cFtrH = hasFtr ? clamp(ftrH, 0, Math.max(0, bodyH - baseR - 40)) : 0;
  const rFtr = hasFtr ? Math.min(baseR, cFtrW * 0.4, cFtrH * 0.45) : 0;
  const drawBRBay = hasFtr && footerAlign === 'right' && cFtrW > 20 && cFtrH > 20;
  const drawBLBay = hasFtr && footerAlign === 'left' && cFtrW > 20 && cFtrH > 20;

  const leftTopMin = bodyTop + (drawTLBay ? cTLH + rTL + 16 : baseR + 12);
  const leftBotMax = B - (drawBLBay ? cFtrH + rFtr + 16 : baseR + 14);
  const cLSW = hasLeftSide ? clamp(leftSideW, 0, Math.max(0, innerW * 0.28)) : 0;
  const cLSTop = hasLeftSide ? Math.max(leftTopMin, leftSideY) : 0;
  const cLSBot = hasLeftSide ? Math.min(leftBotMax, cLSTop + leftSideH) : 0;
  const effLSH = cLSBot - cLSTop;
  const rLS = hasLeftSide ? Math.min(baseR, cLSW * 0.4, effLSH * 0.25) : 0;
  const drawLeftSide = hasLeftSide && cLSW > 20 && effLSH > rLS * 2 + 12;

  const rightTopMin = bodyTop + (drawTRBay ? cTRH + rTR + 16 : baseR + 12);
  const rightBotMax = B - (drawBRBay ? cFtrH + rFtr + 16 : baseR + 14);
  const cRSW = hasRightSide ? clamp(rightSideW, 0, Math.max(0, innerW * 0.28)) : 0;
  const cRSTop = hasRightSide ? Math.max(rightTopMin, rightSideY) : 0;
  const cRSBot = hasRightSide ? Math.min(rightBotMax, cRSTop + rightSideH) : 0;
  const effRSH = cRSBot - cRSTop;
  const rRS = hasRightSide ? Math.min(baseR, cRSW * 0.4, effRSH * 0.25) : 0;
  const drawRightSide = hasRightSide && cRSW > 20 && effRSH > rRS * 2 + 12;

  const d: string[] = [];

  if (isInsideStacked) {
    d.push(`M ${L} ${T + baseR}`);
    d.push(`A ${baseR} ${baseR} 0 0 1 ${L + baseR} ${T}`);
    d.push(`L ${L + cTabW - rTab} ${T}`);
    d.push(`A ${rTab} ${rTab} 0 0 1 ${L + cTabW} ${T + rTab}`);
    d.push(`L ${L + cTabW} ${bodyTop - rTab}`);
    d.push(`A ${rTab} ${rTab} 0 0 0 ${L + cTabW + rTab} ${bodyTop}`);
  } else if (drawTLBay) {
    const hx = L + cTLW;
    const hy = bodyTop + cTLH;
    d.push(`M ${L} ${hy + rTL}`);
    d.push(`A ${rTL} ${rTL} 0 0 1 ${L + rTL} ${hy}`);
    d.push(`L ${hx - rTL} ${hy}`);
    d.push(`A ${rTL} ${rTL} 0 0 0 ${hx} ${hy - rTL}`);
    d.push(`L ${hx} ${bodyTop + rTL}`);
    d.push(`A ${rTL} ${rTL} 0 0 1 ${hx + rTL} ${bodyTop}`);
  } else {
    d.push(`M ${L} ${bodyTop + baseR}`);
    d.push(`A ${baseR} ${baseR} 0 0 1 ${L + baseR} ${bodyTop}`);
  }

  if (drawTRBay) {
    const hx = R - cTRW;
    const hy = bodyTop + cTRH;
    d.push(`L ${hx - rTR} ${bodyTop}`);
    d.push(`A ${rTR} ${rTR} 0 0 1 ${hx} ${bodyTop + rTR}`);
    d.push(`L ${hx} ${hy - rTR}`);
    d.push(`A ${rTR} ${rTR} 0 0 0 ${hx + rTR} ${hy}`);
    d.push(`L ${R - rTR} ${hy}`);
    d.push(`A ${rTR} ${rTR} 0 0 1 ${R} ${hy + rTR}`);
  } else {
    d.push(`L ${R - baseR} ${bodyTop}`);
    d.push(`A ${baseR} ${baseR} 0 0 1 ${R} ${bodyTop + baseR}`);
  }

  if (drawRightSide) {
    d.push(`L ${R} ${cRSTop - rRS}`);
    d.push(`A ${rRS} ${rRS} 0 0 1 ${R - rRS} ${cRSTop}`);
    d.push(`L ${R - cRSW + rRS} ${cRSTop}`);
    d.push(`A ${rRS} ${rRS} 0 0 0 ${R - cRSW} ${cRSTop + rRS}`);
    d.push(`L ${R - cRSW} ${cRSBot - rRS}`);
    d.push(`A ${rRS} ${rRS} 0 0 0 ${R - cRSW + rRS} ${cRSBot}`);
    d.push(`L ${R - rRS} ${cRSBot}`);
    d.push(`A ${rRS} ${rRS} 0 0 1 ${R} ${cRSBot + rRS}`);
  }

  if (drawBRBay) {
    const fx = R - cFtrW;
    const fy = B - cFtrH;
    d.push(`L ${R} ${fy - rFtr}`);
    d.push(`A ${rFtr} ${rFtr} 0 0 1 ${R - rFtr} ${fy}`);
    d.push(`L ${fx + rFtr} ${fy}`);
    d.push(`A ${rFtr} ${rFtr} 0 0 0 ${fx} ${fy + rFtr}`);
    d.push(`L ${fx} ${B - rFtr}`);
    d.push(`A ${rFtr} ${rFtr} 0 0 1 ${fx - rFtr} ${B}`);
  } else {
    d.push(`L ${R} ${B - baseR}`);
    d.push(`A ${baseR} ${baseR} 0 0 1 ${R - baseR} ${B}`);
  }

  if (drawBLBay) {
    const fx = L + cFtrW;
    const fy = B - cFtrH;
    d.push(`L ${fx + rFtr} ${B}`);
    d.push(`A ${rFtr} ${rFtr} 0 0 1 ${fx} ${B - rFtr}`);
    d.push(`L ${fx} ${fy + rFtr}`);
    d.push(`A ${rFtr} ${rFtr} 0 0 0 ${fx - rFtr} ${fy}`);
    d.push(`L ${L + rFtr} ${fy}`);
    d.push(`A ${rFtr} ${rFtr} 0 0 1 ${L} ${fy - rFtr}`);
  } else {
    d.push(`L ${L + baseR} ${B}`);
    d.push(`A ${baseR} ${baseR} 0 0 1 ${L} ${B - baseR}`);
  }

  if (drawLeftSide) {
    d.push(`L ${L} ${cLSBot + rLS}`);
    d.push(`A ${rLS} ${rLS} 0 0 1 ${L + rLS} ${cLSBot}`);
    d.push(`L ${L + cLSW - rLS} ${cLSBot}`);
    d.push(`A ${rLS} ${rLS} 0 0 0 ${L + cLSW} ${cLSBot - rLS}`);
    d.push(`L ${L + cLSW} ${cLSTop + rLS}`);
    d.push(`A ${rLS} ${rLS} 0 0 0 ${L + cLSW - rLS} ${cLSTop}`);
    d.push(`L ${L + rLS} ${cLSTop}`);
    d.push(`A ${rLS} ${rLS} 0 0 1 ${L} ${cLSTop - rLS}`);
  }

  d.push('Z');
  return d.join(' ');
}

/**
 * Nebula's unified sculpted hull container (replaces legacy `FramePanel` and
 * `FrameConnector`). Draws a continuous, ResizeObserver-driven SVG silhouette
 * that carves clean negative-space coves for titles, header actions, left/right
 * lateral flanks, and footer bays — all sharing a single consistent compass radius.
 */
export const ScoopedPanel = (props: ScoopedPanelProps) => {
  const {
    tabTitle,
    titlePlacement = 'outside',
    badge,
    children,
    headerActions,
    leftSideActions,
    rightSideActions,
    footerActions,
    footerAlign = 'right',
    accentBorder = false,
    dockGap = 12,
    cornerRadius,
    className,
  } = props;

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
  const [radius, setRadius] = useState<number>(DEFAULT_RADIUS);

  useEffect(() => {
    const syncRadius = () => setRadius(readScoopRadius(rootRef.current));
    syncRadius();
    if (typeof MutationObserver === 'undefined') return;
    const mo = new MutationObserver(syncRadius);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-nb-style', 'data-nb-theme'],
    });
    return () => mo.disconnect();
  }, []);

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
  }, [tabTitle, titlePlacement, headerActions, leftSideActions, rightSideActions, footerActions]);

  const isCompact = rootSize.width > 0 && rootSize.width < 560;
  const hasTitle = Boolean(tabTitle);
  const hasHdr = Boolean(headerActions);

  const effectiveTabW =
    hasTitle && tabSize.width > 0
      ? titlePlacement === 'inside'
        ? tabSize.width + 28
        : tabSize.width + dockGap + 8
      : 0;

  const effectiveHdrW = hasHdr && hdrSize.width > 0 ? hdrSize.width + dockGap : 0;
  const effectiveHdrH = hasHdr && hdrSize.height > 0 ? hdrSize.height + dockGap : 0;

  const minHorizontalGap = titlePlacement === 'outside' ? 56 : 36;
  const sameRowHeader =
    !hasTitle ||
    !hasHdr ||
    rootSize.width === 0 ||
    effectiveTabW + effectiveHdrW + minHorizontalGap <= rootSize.width;

  const naturalTabH = hasTitle && tabSize.height > 0 ? tabSize.height + 10 : 0;
  const effectiveTabH =
    hasTitle && hasHdr && sameRowHeader
      ? Math.max(naturalTabH, effectiveHdrH)
      : naturalTabH;

  const bodyTop = hasTitle && hasHdr && !sameRowHeader ? effectiveTabH + 1 : 1;

  const effectiveFtrW = footerActions && ftrSize.width > 0 ? ftrSize.width + dockGap : 0;
  const effectiveFtrH = footerActions && ftrSize.height > 0 ? ftrSize.height + dockGap : 0;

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

  const effectiveLeftSideW = leftSideActions && leftSideSize.width > 0 ? leftSideSize.width + dockGap : 0;
  const effectiveLeftSideH = leftSideActions && leftSideSize.height > 0 ? leftSideSize.height + sidePadY * 2 : 0;

  const effectiveRightSideW = rightSideActions && rightSideSize.width > 0 ? rightSideSize.width + dockGap : 0;
  const effectiveRightSideH = rightSideActions && rightSideSize.height > 0 ? rightSideSize.height + sidePadY * 2 : 0;

  const effectiveRadius = cornerRadius ?? radius;

  const hullPath = buildUnifiedScoopedHull({
    width: rootSize.width,
    height: rootSize.height,
    strokeWidth: 2,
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
      ? leftSideTopY + effectiveLeftSideH + (footerAlign === 'left' && effectiveFtrH > 0 ? effectiveFtrH + 34 : 36)
      : 0;
  const rightNeedH =
    effectiveRightSideH > 0
      ? rightSideTopY + effectiveRightSideH + (footerAlign === 'right' && effectiveFtrH > 0 ? effectiveFtrH + 34 : 36)
      : 0;
  const minHeight = Math.max(leftNeedH, rightNeedH) || undefined;

  const titleAlignHeight = hasHdr && sameRowHeader && hdrSize.height > 0 ? hdrSize.height : undefined;

  return (
    <ScoopedPanelContext.Provider value={{isCompact, width: rootSize.width}}>
      <div
        ref={rootRef}
        style={minHeight ? {minHeight: `${minHeight}px`} : undefined}
        className={clsxMerge(
          'nb-scooped-panel',
          `nb-scooped-panel--title-${titlePlacement}`,
          accentBorder && 'nb-scooped-panel--accent',
          className
        )}
      >
        {rootSize.width > 0 && rootSize.height > 0 && (
          <svg
            className="nb-scooped-panel__svg"
            width={rootSize.width}
            height={rootSize.height}
            viewBox={`0 0 ${rootSize.width} ${rootSize.height}`}
            aria-hidden="true"
          >
            <path className="nb-scooped-panel__hull" d={hullPath}/>
          </svg>
        )}

        {tabTitle && (
          <div
            ref={tabRef}
            className={`nb-scooped-panel__tab nb-scooped-panel__tab--${titlePlacement}`}
            style={titleAlignHeight ? {minHeight: `${titleAlignHeight}px`} : undefined}
          >
            <span className="nb-scooped-panel__tab-dot" aria-hidden="true"/>
            {tabTitle}
            {badge && <span className="nb-scooped-panel__tab-badge">{badge}</span>}
          </div>
        )}

        {headerActions && (
          <div
            ref={hdrRef}
            className="nb-scooped-panel__bay nb-scooped-panel__bay--top-right"
            style={!sameRowHeader && effectiveTabH > 0 ? {top: `${effectiveTabH + 6}px`} : undefined}
          >
            {headerActions}
          </div>
        )}

        {leftSideActions && (
          <div
            ref={leftSideRef}
            className="nb-scooped-panel__side nb-scooped-panel__side--left"
            style={{top: `${leftSideTopY + sidePadY}px`}}
          >
            {leftSideActions}
          </div>
        )}

        {rightSideActions && (
          <div
            ref={rightSideRef}
            className="nb-scooped-panel__side nb-scooped-panel__side--right"
            style={{top: `${rightSideTopY + sidePadY}px`}}
          >
            {rightSideActions}
          </div>
        )}

        <div
          className="nb-scooped-panel__body"
          style={{
            paddingTop: `${padTop}px`,
            paddingBottom: `${padBottom}px`,
            paddingLeft: `${padLeft}px`,
            paddingRight: `${padRight}px`,
          }}
        >
          {children}
        </div>

        {footerActions && (
          <div
            ref={ftrRef}
            className={`nb-scooped-panel__bay ${
              footerAlign === 'left'
                ? 'nb-scooped-panel__bay--bottom-left'
                : 'nb-scooped-panel__bay--bottom-right'
            }`}
          >
            {footerActions}
          </div>
        )}
      </div>
    </ScoopedPanelContext.Provider>
  );
};
