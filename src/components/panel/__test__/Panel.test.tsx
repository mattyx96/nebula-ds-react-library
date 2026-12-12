import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {Panel, PanelActionGroup} from '../Panel.tsx';
import {panelOutlineVariants, panelSurfaceVariants} from '../../../variants/panel';

describe('Panel', () => {
  it('renders flat mode with body, optional title, and optional actions without sculpted hull overhead', () => {
    const {container} = render(
      <Panel
        title="Panel Title"
        renderActions={<button type="button">Action</button>}
      >
        <p>Panel Content</p>
      </Panel>
    );

    expect(screen.getByText('Panel Title')).toBeInTheDocument();
    expect(screen.getByText('Panel Content')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Action'})).toBeInTheDocument();
    expect(container.querySelector('.nb-panel--scooped')).toBeNull();
    expect(container.querySelector('.nb-panel__inner')).toBeTruthy();
  });

  it('applies every surface and outline variant cleanly in flat mode', () => {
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

  it('auto-engages sculpted hull mode with outside title and badge', () => {
    const {container} = render(
      <Panel title="Nebula Command" badge="LIVE">
        <p>Telemetry online</p>
      </Panel>
    );

    expect(screen.getByText('Nebula Command')).toBeInTheDocument();
    expect(screen.getByText('LIVE')).toBeInTheDocument();
    expect(screen.getByText('Telemetry online')).toBeInTheDocument();
    expect(container.querySelector('.nb-panel--scooped')).toBeTruthy();
    expect(container.querySelector('.nb-panel--title-outside')).toBeTruthy();
  });

  it('supports inside titlePlacement, accentBorder, and explicit surface/outline in sculpted mode', () => {
    const {container} = render(
      <Panel
        title="Inside Title"
        titlePlacement="inside"
        surface="subtle"
        outline="200"
        accentBorder
      >
        <p>Body</p>
      </Panel>
    );

    const root = container.querySelector('.nb-panel--scooped');
    expect(root).toHaveClass('nb-panel--title-inside');
    expect(root).toHaveClass('nb-panel--hull-surface-subtle');
    expect(root).toHaveClass('nb-panel--hull-outline-200');
    expect(root).toHaveClass('nb-panel--accent');
  });

  it('renders bays via PanelActionGroup with compliant horizontal half-pill stacking', () => {
    const onCommit = vi.fn();
    render(
      <Panel
        title="Deck"
        footerActions={
          <PanelActionGroup
            items={[
              {id: 'discard', label: 'Discard'},
              {id: 'reset', label: 'Reset'},
              {id: 'commit', label: 'Commit', variant: 'filled', onClick: onCommit},
            ]}
          />
        }
      >
        <p>Main view</p>
      </Panel>
    );

    const discard = screen.getByRole('button', {name: 'Discard'});
    const reset = screen.getByRole('button', {name: 'Reset'});
    const commit = screen.getByRole('button', {name: 'Commit'});

    expect(discard).toHaveClass('nb-button--rounded-default');
    expect(reset).toHaveClass('nb-button--rounded-default');
    expect(commit).toHaveClass('nb-button--rounded-r');

    fireEvent.click(commit);
    expect(onCommit).toHaveBeenCalledTimes(1);
  });
});
