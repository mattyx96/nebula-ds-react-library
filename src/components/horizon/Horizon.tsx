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
}

const SOLAR_RAMP = [
  'var(--nb-background-contrast-primary-500)',
  'var(--nb-background-contrast-primary-200)',
  'var(--nb-secondary-500)',
  'var(--nb-primary-500)',
  'var(--nb-primary-300)',
];

/**
 * Kinetic & Orbital Horizon — decorative SVG band of receding lines in four
 * space-age modes (`orbital`, `solar`, `telemetry`, and `classic`). Pass
 * `aria-hidden="true"` when purely decorative.
 */
export const Horizon = ({
  mode = 'orbital',
  curvature = 42,
  scanning = true,
  color,
  numLines = 15,
  lineThickness = 13,
  distance = 15,
  distanceGrowthFactor = 1.2,
  thicknessDecayFactor = 0.9,
  height,
  width,
  inverse,
  className,
}: HorizonProps) => {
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
  }, [mode, color, numLines, lineThickness, distance, distanceGrowthFactor, thicknessDecayFactor, height, width]);

  if (mode === 'classic') {
    const paths = [];
    let yOffset = inverse ? (distance + distanceGrowthFactor) * (numLines - 1) : 0;
    let currentThickness = lineThickness;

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
      currentThickness *= thicknessDecayFactor;
    }

    return (
      <svg
        ref={svgRef}
        className={clsxMerge('nb-horizon', 'nb-horizon--classic', className)}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {paths}
      </svg>
    );
  }

  const viewW = width ?? 900;
  const viewH = height ?? 210;
  const count = Math.max(2, numLines);

  const lines = Array.from({length: count}, (_, index) => {
    const rawT = index / (count - 1);
    const t = inverse ? 1 - rawT : rawT;
    const y = 14 + Math.pow(t, 1.38) * (viewH - 28);
    const strokeWidth = Math.max(1.2, lineThickness * Math.pow(thicknessDecayFactor, index));
    const arcLift = mode === 'orbital' ? curvature * (1 - t * 0.45) : 0;

    const stroke =
      color
        ? color
        : mode === 'solar'
          ? SOLAR_RAMP[Math.min(SOLAR_RAMP.length - 1, Math.floor(t * SOLAR_RAMP.length))]
          : mode === 'telemetry' && index === 2
            ? 'var(--nb-primary-500)'
            : resolvedColor;

    const d =
      mode === 'orbital'
        ? `M 0 ${y + arcLift * 0.5} Q ${viewW / 2} ${y - arcLift} ${viewW} ${y + arcLift * 0.5}`
        : `M 0 ${y} H ${viewW}`;

    return {index, d, strokeWidth, stroke, delay: `${index * 90}ms`};
  });

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      viewBox={`0 0 ${viewW} ${viewH}`}
      preserveAspectRatio="none"
      className={clsxMerge(
        'nb-horizon',
        `nb-horizon--${mode}`,
        mode === 'telemetry' && scanning && 'nb-horizon--scanning',
        className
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
};
