import {render} from '@testing-library/react';
import {beforeAll, describe, expect, it, vi} from 'vitest';
import {Horizon} from '../Horizon';

declare global {
  interface SVGElement {
    getBBox(): { x: number; y: number; width: number; height: number };
  }
}

describe('Horizon', () => {
  beforeAll(() => {
    SVGElement.prototype.getBBox = vi.fn().mockImplementation(() => ({
      x: 0,
      y: 0,
      width: 100,
      height: 100,
    }));
  });

  it('renders orbital mode by default with quadratic curved paths and clear shade gaps', () => {
    const {container} = render(<Horizon/>);
    const svg = container.querySelector('svg');
    const paths = Array.from(container.querySelectorAll('path'));
    expect(svg).toHaveClass('nb-horizon--orbital');
    expect(paths).toHaveLength(15);
    expect(paths[0].getAttribute('d')).toContain('Q ');

    // Every adjacent pair of orbital shades must have a positive air gap at edges & crest
    for (let i = 0; i < paths.length - 1; i++) {
      const mCurr = paths[i].getAttribute('d')!.match(/M 0 ([0-9.-]+) Q [0-9.-]+ ([0-9.-]+)/)!;
      const mNext = paths[i + 1].getAttribute('d')!.match(/M 0 ([0-9.-]+) Q [0-9.-]+ ([0-9.-]+)/)!;
      const wCurr = Number(paths[i].getAttribute('stroke-width'));
      const wNext = Number(paths[i + 1].getAttribute('stroke-width'));
      const minCenterDist = (wCurr + wNext) / 2;
      expect(Number(mNext[1]) - Number(mCurr[1])).toBeGreaterThan(minCenterDist);
      expect(Number(mNext[2]) - Number(mCurr[2])).toBeGreaterThan(minCenterDist);
    }
  });

  it('renders solar chromatic mode', () => {
    const {container} = render(<Horizon mode="solar" numLines={10}/>);
    const svg = container.querySelector('svg');
    const paths = container.querySelectorAll('path');
    expect(svg).toHaveClass('nb-horizon--solar');
    expect(paths).toHaveLength(10);
  });

  it('renders telemetry mode with scanning class toggle', () => {
    const {container, rerender} = render(<Horizon mode="telemetry" scanning/>);
    expect(container.querySelector('svg')).toHaveClass('nb-horizon--scanning');
    rerender(<Horizon mode="telemetry" scanning={false}/>);
    expect(container.querySelector('svg')).not.toHaveClass('nb-horizon--scanning');
  });

  it('renders classic mode with custom color, thickness, and dimensions', () => {
    const {container} = render(
      <Horizon
        mode="classic"
        color="red"
        numLines={12}
        lineThickness={20}
        thicknessDecayFactor={0.9}
        height={300}
        width={500}
        className="custom-class"
      />
    );
    const svg = container.querySelector('svg');
    const paths = container.querySelectorAll('path');
    expect(svg).toHaveClass('custom-class');
    expect(svg).toHaveAttribute('height', '300');
    expect(svg).toHaveAttribute('width', '500');
    expect(paths).toHaveLength(12);
    expect(paths[0]).toHaveAttribute('stroke', 'red');
    expect(paths[0]).toHaveAttribute('stroke-width', '20');
  });

  it('renders backdrop mode inside an aria-hidden full-bleed wrapper with progressive thickness', () => {
    const {container} = render(<Horizon mode="orbital" backdrop/>);
    const wrapper = container.querySelector('.nb-horizon-backdrop');
    const svg = wrapper?.querySelector('svg');
    const paths = Array.from(container.querySelectorAll('path'));

    expect(wrapper).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('preserveAspectRatio', 'none');
    expect(Number(paths[0].getAttribute('stroke-width'))).toBeGreaterThan(
      Number(paths[paths.length - 1].getAttribute('stroke-width'))
    );
  });
});
