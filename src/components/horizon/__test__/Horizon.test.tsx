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

  it('renders orbital mode by default with quadratic curved paths', () => {
    const {container} = render(<Horizon/>);
    const svg = container.querySelector('svg');
    const paths = container.querySelectorAll('path');
    expect(svg).toHaveClass('nb-horizon--orbital');
    expect(paths).toHaveLength(15);
    expect(paths[0].getAttribute('d')).toContain('Q ');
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
});
