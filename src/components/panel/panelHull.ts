export type PanelTitlePlacement = 'outside' | 'inside';
export type PanelFooterAlign = 'right' | 'left';

export const DEFAULT_PANEL_SCOOP_RADIUS = 14;

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

export const readPanelScoopRadius = (el: HTMLElement | null): number => {
  if (!el || typeof window === 'undefined') return DEFAULT_PANEL_SCOOP_RADIUS;
  const raw = parseFloat(window.getComputedStyle(el).getPropertyValue('--nb-scoop-base-r'));
  return Number.isFinite(raw) ? raw : DEFAULT_PANEL_SCOOP_RADIUS;
};

/**
 * Generates a single closed, mathematically tangential SVG path for Nebula's
 * unified sculpted Panel hull where every outer corner, convex scoop shoulder,
 * and concave inner fillet shares the exact same compass radius.
 */
export function buildUnifiedPanelHull(opts: {
  width: number;
  height: number;
  strokeWidth: number;
  radius: number;
  titlePlacement: PanelTitlePlacement;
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
  footerAlign: PanelFooterAlign;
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

  const rawTLW = isOutsideScoopSameRow ? tabW : 0;
  const rawTLH = isOutsideScoopSameRow ? tabH : 0;

  const rawTRW = hasHdr ? hdrW : 0;
  const rawTRH = hasHdr ? hdrH : 0;

  const bothTopBays = rawTLW > 12 && rawTRW > 12;
  const maxTopW = Math.max(0, innerW - 48);

  const minBelowTopBay = Math.max(24, baseR * 2);

  const cTLW = rawTLW > 12 ? clamp(rawTLW, 0, maxTopW) : 0;
  const cTLH = rawTLH > 12 ? clamp(rawTLH, 0, Math.max(0, bodyH - minBelowTopBay)) : 0;
  const rTL = cTLW > 20 && cTLH > 20 ? Math.min(baseR, cTLW * 0.4, cTLH * 0.45) : 0;
  const drawTLBay = cTLW > 20 && cTLH > 20 && (!bothTopBays || cTLW + rawTRW + 44 <= innerW);

  const cTRW = rawTRW > 12 ? clamp(rawTRW, 0, maxTopW) : 0;
  const cTRH = rawTRH > 12 ? clamp(rawTRH, 0, Math.max(0, bodyH - minBelowTopBay)) : 0;
  const rTR = cTRW > 20 && cTRH > 20 ? Math.min(baseR, cTRW * 0.4, cTRH * 0.45) : 0;
  const drawTRBay = cTRW > 20 && cTRH > 20 && (!bothTopBays || cTRW + rawTLW + 44 <= innerW);

  const cTabW = isInsideStacked ? clamp(tabW, 64, Math.max(64, innerW - baseR - 36)) : 0;
  const rTab = isInsideStacked ? Math.min(baseR, tabH * 0.45, cTabW * 0.25) : 0;

  const cFtrW = hasFtr ? clamp(ftrW, 0, Math.max(0, innerW - baseR - 44)) : 0;
  const cFtrH = hasFtr ? clamp(ftrH, 0, Math.max(0, bodyH - baseR - 40)) : 0;
  const rFtr = hasFtr ? Math.min(baseR, cFtrW * 0.4, cFtrH * 0.45) : 0;
  const drawBRBay = hasFtr && footerAlign === 'right' && cFtrW > 20 && cFtrH > 20;
  const drawBLBay = hasFtr && footerAlign === 'left' && cFtrW > 20 && cFtrH > 20;

  const minSideGap = 4;

  const cLSW = hasLeftSide ? clamp(leftSideW, 0, Math.max(0, innerW * 0.28)) : 0;
  const maxLeftR = hasLeftSide ? Math.min(baseR, cLSW * 0.4) : 0;
  const leftEdgeTopEnd = bodyTop + (drawTLBay ? cTLH + rTL : baseR);
  const leftEdgeBotStart = B - (drawBLBay ? cFtrH + rFtr : baseR);
  const leftTopMin = leftEdgeTopEnd + maxLeftR + minSideGap;
  const leftBotMax = leftEdgeBotStart - maxLeftR - minSideGap;
  const cLSTop = hasLeftSide ? Math.max(leftTopMin, leftSideY) : 0;
  const cLSBot = hasLeftSide ? Math.min(leftBotMax, cLSTop + leftSideH) : 0;
  const effLSH = cLSBot - cLSTop;
  const rLS = hasLeftSide ? Math.min(maxLeftR, effLSH * 0.25) : 0;
  const drawLeftSide = hasLeftSide && cLSW > 20 && effLSH > rLS * 2 + 12;

  const cRSW = hasRightSide ? clamp(rightSideW, 0, Math.max(0, innerW * 0.28)) : 0;
  const maxRightR = hasRightSide ? Math.min(baseR, cRSW * 0.4) : 0;
  const rightEdgeTopEnd = bodyTop + (drawTRBay ? cTRH + rTR : baseR);
  const rightEdgeBotStart = B - (drawBRBay ? cFtrH + rFtr : baseR);
  const rightTopMin = rightEdgeTopEnd + maxRightR + minSideGap;
  const rightBotMax = rightEdgeBotStart - maxRightR - minSideGap;
  const cRSTop = hasRightSide ? Math.max(rightTopMin, rightSideY) : 0;
  const cRSBot = hasRightSide ? Math.min(rightBotMax, cRSTop + rightSideH) : 0;
  const effRSH = cRSBot - cRSTop;
  const rRS = hasRightSide ? Math.min(maxRightR, effRSH * 0.25) : 0;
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
