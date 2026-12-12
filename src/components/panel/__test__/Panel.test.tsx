import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {Panel} from '../Panel.tsx';
import {panelOutlineVariants, panelSurfaceVariants} from '../../../variants/panel';

describe('Panel', () => {
  it('renders body, optional title, and optional actions', () => {
    render(
      <Panel
        renderTitle={<span>Panel Title</span>}
        renderActions={<button type="button">Action</button>}
      >
        <p>Panel Content</p>
      </Panel>
    );

    expect(screen.getByText('Panel Title')).toBeInTheDocument();
    expect(screen.getByText('Panel Content')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Action'})).toBeInTheDocument();
  });

  it('applies every surface and outline variant cleanly', () => {
    panelSurfaceVariants.forEach((surface) => {
      panelOutlineVariants.forEach((outline) => {
        const {container, unmount} = render(
          <Panel surface={surface} outline={outline}>
            <span>Specimen</span>
          </Panel>
        );
        const inner = container.querySelector('.nb-panel__inner');
        expect(inner).toHaveClass(`nb-panel--surface-${surface}`);
        expect(inner).toHaveClass(`nb-panel--outline-${outline}`);
        unmount();
      });
    });
  });

  it('stops click propagation on the inner surface while invoking onClick', () => {
    const parentClick = vi.fn();
    const panelClick = vi.fn();
    render(
      <div onClick={parentClick}>
        <Panel onClick={panelClick}>
          <span>Clickable</span>
        </Panel>
      </div>
    );

    fireEvent.click(screen.getByText('Clickable'));
    expect(panelClick).toHaveBeenCalledTimes(1);
    expect(parentClick).not.toHaveBeenCalled();
  });
});
