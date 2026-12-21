import {useEffect, useRef, useState} from 'react';
import {clsxMerge} from '../../common/utils/classNameUtils';
import './Horizon.css';

export type HorizonMode = 'orbital' | 'solar' | 'telemetry' | 'classic';

export interface HorizonProps {
  /**
   * Visual mode:
   * - `'orbital'` (default): planetary horizon curvature driven by `curvature`.
   * - `'solar'`: 1970s chromatic warm-palette decay across receding bands.
   * - `'telemetry'`: animated oscilloscope scan wave across the lines.
   * - `'classic'`: original v0.3 flat monochrome receding stripes.
   */
  mode?: HorizonMode;
  /** Arc pitch lift in px when `mode="orbital"` (default `42`). */
  curvature?: number;
  /** Toggle scan animation when `mode="telemetry"` (default `true`). */
  scanning?: boolean;
  /** Stroke color (ignored in `'solar'` mode unless explicitly passed). Defaults to `--nb-background-contrast-primary-500`. */
  color?: string;
  /** Number of lines. Default `15`. */
  numLines?: number;
  /** Thickness of the first line in px. Default `13`. */
  lineThickness?: number;
  /** Base gap between lines in px. Default `15`. */
  distance?: number;
  /** Multiplier applied to the gap on each line. Default `1.2`. */
  distanceGrowthFactor?: number;
  /** Multiplier applied to thickness on each line. Default `0.9`. */
  thicknessDecayFactor?: number;
  className?: string;
  /** Fixed height in px (defaults to measured bounding box or responsive viewBox). */
  height?: number;
  /** Fixed width in px (defaults to measured bounding box or container width). */
  width?: number;
  /** Draw the lines from the bottom up instead of the top down. */
  inverse?: boolean;
  /**
   * Render as a fixed, full-bleed decorative background behind a viewport app shell.
   * Reaches ~50% viewport height with horizontal bleed on mobile and desktop,
   * and progressive line thickness (thinner at the bottom, thicker toward screen center).
   */
  backdrop?: boolean;
}

const SOLAR_RAMP = [
  'var(--nb-background-contrast-primary-500)',
  'var(--nb-background-contrast-primary-200)',
  'var(--nb-background-accent-500)',
  'var(--nb-background-accent-200)',
  'var(--nb-background-contrast-primary-50)',
];

/**
 * Kinetic & Orbital Horizon — decorative SVG band of receding lines in four
 * space-age modes (`orbital`, `solar`, `telemetry`, and `classic`). Pass
 * `aria-hidden="true"` when purely decorative.
 */
export const Horizon = ({
  mode = 'orbital',
  curvature,
  scanning = true,
  color,
  numLines = 15,
  lineThickness,
  distance = 15,
  distanceGrowthFactor = 1.2,
  thicknessDecayFactor,
  height,
  width,
  inverse,
  backdrop = false,
  className,
}: HorizonProps) => {
  const resolvedCurvature = curvature ?? (backdrop ? 56 : 42);
  const resolvedLineThickness = lineThickness ?? (backdrop ? 18 : 13);
  const resolvedThicknessDecay = thicknessDecayFactor ?? (backdrop ? 0.84 : 0.9);
  const svgRef = useRef<SVGSVGElement>(null);
  const [svgWidth, setSvgWidth] = useState(width ?? 1200);
  const resolvedColor = color ?? 'var(--nb-background-contrast-primary-500)';

  const fitSvgPathElements = () => {
    if (!svgRef.current) return;
    if (mode !== 'classic') {
      const targetW = width ?? svgRef.current.clientWidth ?? 1200;
      if (targetW > 0) setSvgWidth(targetW);
      return;
    }
    const pathElements = svgRef.current.querySelectorAll('path');
    if (pathElements.length > 0 && typeof pathElements[0].getBBox === 'function') {
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      pathElements.forEach((pathElement) => {
        const pathBox = pathElement.getBBox();
        minX = Math.min(minX, pathBox.x);
        minY = Math.min(minY, pathBox.y);
        maxX = Math.max(maxX, pathBox.x + pathBox.width);
        maxY = Math.max(maxY, pathBox.y + pathBox.height);
      });

      const svgHeight = height || maxY - minY;
      const currentSvgWidth = width || svgRef.current.clientWidth || maxX - minX;

      svgRef.current.setAttribute('height', `${svgHeight}`);
      svgRef.current.setAttribute('width', `${currentSvgWidth}`);
      setSvgWidth(currentSvgWidth);
    }
  };

  useEffect(() => {
    window.addEventListener('resize', fitSvgPathElements);
    return () => window.removeEventListener('resize', fitSvgPathElements);
  });

  useEffect(() => {
    fitSvgPathElements();
  }, [mode, color, numLines, resolvedLineThickness, distance, distanceGrowthFactor, resolvedThicknessDecay, height, width]);

  if (mode === 'classic') {
    const paths = [];
    let yOffset = inverse ? (distance + distanceGrowthFactor) * (numLines - 1) : 0;
    let currentThickness = resolvedLineThickness;

    for (let i = 0; i < numLines; i++) {
      paths.push(
        <path
          key={i}
          d={`M0 ${yOffset}H${svgWidth}`}
          stroke={resolvedColor}
          strokeWidth={currentThickness}
        />
      );
      yOffset += inverse ? -(distance + distanceGrowthFactor) : distance + distanceGrowthFactor;
      currentThickness *= resolvedThicknessDecay;
    }

    const classicSvg = (
      <svg
        ref={svgRef}
        className={clsxMerge('nb-horizon', 'nb-horizon--classic', !backdrop && className)}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {paths}
      </svg>
    );

    if (backdrop) {
      return (
        <div className={clsxMerge('nb-horizon-backdrop', className)} aria-hidden="true">
          {classicSvg}
        </div>
      );
    }

    return classicSvg;
  }

  const viewW = width ?? 900;
  const count = Math.max(2, numLines);
  const safeCurvature = mode === 'orbital' ? resolvedCurvature : 0;
  const minGap = Math.max(3, Math.round(distance * 0.25));

  const rawEntries = Array.from({length: count}, (_, index) => {
    const rawT = index / (count - 1);
    const t = inverse ? 1 - rawT : rawT;
    const strokeWidth = Math.max(1.2, resolvedLineThickness * Math.pow(resolvedThicknessDecay, index));
    const arcLift = safeCurvature * (1 - t * 0.45);
    return {index, t, strokeWidth, arcLift};
  });

  // Order top-to-bottom visually so every adjacent pair has a guaranteed clear gap
  const ordered = inverse ? [...rawEntries].reverse() : rawEntries;
  const yPositions: number[] = [0];
  for (let i = 0; i < ordered.length - 1; i++) {
    const curr = ordered[i];
    const next = ordered[i + 1];
    const arcDelta = Math.abs(curr.arcLift - next.arcLift);
    const gap = minGap * Math.pow(distanceGrowthFactor, i * 0.3);
    const step = (curr.strokeWidth + next.strokeWidth) / 2 + gap + arcDelta * 0.5;
    yPositions.push(yPositions[i] + step);
  }

  let minBoundsY = Infinity;
  let maxBoundsY = -Infinity;
  ordered.forEach((entry, i) => {
    const y = yPositions[i];
    const halfStroke = entry.strokeWidth / 2;
    const topExt = Math.min(y - entry.arcLift, y + entry.arcLift * 0.5) - halfStroke;
    const botExt = Math.max(y - entry.arcLift, y + entry.arcLift * 0.5) + halfStroke;
    minBoundsY = Math.min(minBoundsY, topExt);
    maxBoundsY = Math.max(maxBoundsY, botExt);
  });

  const padY = 6;
  const yShift = padY - minBoundsY;
  const naturalH = Math.ceil(maxBoundsY - minBoundsY + padY * 2);
  const viewH = height ? Math.max(height, naturalH) : naturalH;

  const lines = ordered.map((entry, i) => {
    const y = yPositions[i] + yShift;
    const stroke =
      color
        ? color
        : mode === 'solar'
          ? SOLAR_RAMP[Math.min(SOLAR_RAMP.length - 1, Math.floor(entry.t * SOLAR_RAMP.length))]
          : resolvedColor;

    const d =
      mode === 'orbital'
        ? `M 0 ${y + entry.arcLift * 0.5} Q ${viewW / 2} ${y - entry.arcLift} ${viewW} ${y + entry.arcLift * 0.5}`
        : `M 0 ${y} H ${viewW}`;

    return {
      index: entry.index,
      d,
      strokeWidth: entry.strokeWidth,
      stroke,
      delay: `${entry.index * 90}ms`,
    };
  });

  const svg = (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      viewBox={`0 0 ${viewW} ${viewH}`}
      preserveAspectRatio={backdrop || height ? 'none' : 'xMidYMid meet'}
      className={clsxMerge(
        'nb-horizon',
        `nb-horizon--${mode}`,
        mode === 'telemetry' && scanning && 'nb-horizon--scanning',
        !backdrop && className
      )}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {lines.map((line) => (
        <path
          key={line.index}
          className="nb-horizon__line"
          d={line.d}
          stroke={line.stroke}
          strokeWidth={line.strokeWidth}
          fill="none"
          style={{animationDelay: line.delay}}
        />
      ))}
    </svg>
  );

  if (backdrop) {
    return (
      <div className={clsxMerge('nb-horizon-backdrop', className)} aria-hidden="true">
        {svg}
      </div>
    );
  }

  return svg;
};
