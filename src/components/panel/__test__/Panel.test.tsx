import {fireEvent, render, screen, waitFor} from '@testing-library/react';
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

  it('auto-engages sculpted hull mode with outside title and 500 default outline', () => {
    const {container} = render(
      <Panel scooped title="Nebula Command">
        <p>Telemetry online</p>
      </Panel>
    );

    expect(screen.getByText('Nebula Command')).toBeInTheDocument();
    expect(screen.getByText('Telemetry online')).toBeInTheDocument();
    expect(container.querySelector('.nb-panel--scooped')).toBeTruthy();
    expect(container.querySelector('.nb-panel--title-outside')).toBeTruthy();
    expect(container.querySelector('.nb-panel--hull-outline-500')).toBeTruthy();
    expect(container.querySelector('.nb-panel__tab-dot')).toBeNull();
    expect(container.querySelector('.nb-panel__tab-badge')).toBeNull();
  });

  it('supports deliberate bayOutset protrusion on docked bays', () => {
    const {container} = render(
      <Panel
        title="Outset Bay"
        bayOutset={8}
        headerActions={<button type="button">Ping</button>}
        footerActions={<button type="button">Commit</button>}
      >
        <p>Body</p>
      </Panel>
    );

    const headerBay = container.querySelector('.nb-panel__bay--top-right') as HTMLElement;
    const footerBay = container.querySelector('.nb-panel__bay--bottom-right') as HTMLElement;
    expect(headerBay.style.top).toBe('-8px');
    expect(headerBay.style.right).toBe('-8px');
    expect(footerBay.style.bottom).toBe('-8px');
    expect(footerBay.style.right).toBe('-8px');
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

  it('folds leftSideActions and rightSideActions into header overflow below sm (<768px) by default', async () => {
    const rectSpy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({
        width: 480,
        height: 360,
        top: 0,
        left: 0,
        bottom: 360,
        right: 480,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      });

    const onTelemetry = vi.fn();
    const onBookmark = vi.fn();

    try {
      const {container} = render(
        <Panel
          title="Compact Console"
          headerActions={
            <PanelActionGroup
              overflowLabel="More header actions"
              items={[
                {id: 'alerts', label: 'Alerts'},
                {id: 'export', label: 'Export', variant: 'filled'},
              ]}
            />
          }
          leftSideActions={
            <PanelActionGroup
              orientation="vertical"
              items={[{id: 'telemetry', label: 'Telemetry', onClick: onTelemetry}]}
            />
          }
          rightSideActions={
            <PanelActionGroup
              orientation="vertical"
              items={[{id: 'bookmark', label: 'Bookmark', onClick: onBookmark}]}
            />
          }
        >
          <p>Body</p>
        </Panel>
      );

      // Flank bays are removed below sm
      expect(container.querySelector('.nb-panel__side--left')).toBeNull();
      expect(container.querySelector('.nb-panel__side--right')).toBeNull();

      // Header three-dots menu opens and contains both left & right side actions
      const moreBtn = screen.getByRole('button', {name: 'More header actions'});
      fireEvent.click(moreBtn);
      await waitFor(() =>
        expect(screen.getByRole('menu', {hidden: true})).not.toHaveAttribute('hidden')
      );
      const menu = screen.getByRole('menu');
      const alertsItem = screen.getByRole('menuitem', {name: 'Alerts'});
      const telemetryItem = screen.getByRole('menuitem', {name: 'Telemetry'});
      expect(screen.getByRole('menuitem', {name: 'Bookmark'})).toBeInTheDocument();
      fireEvent.keyDown(menu, {key: 'ArrowDown'});
      await waitFor(() => expect(alertsItem).toHaveAttribute('data-highlighted'));
      fireEvent.keyDown(menu, {key: 'ArrowDown'});
      await waitFor(() => expect(telemetryItem).toHaveAttribute('data-highlighted'));
      fireEvent.click(telemetryItem);
      await waitFor(() => expect(onTelemetry).toHaveBeenCalledTimes(1));
    } finally {
      rectSpy.mockRestore();
    }
  });

  it('keeps side actions on flanks below sm when collapseSideActions={false}', () => {
    const rectSpy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({
        width: 480,
        height: 360,
        top: 0,
        left: 0,
        bottom: 360,
        right: 480,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      });

    try {
      const {container} = render(
        <Panel
          title="Flanks Preserved"
          collapseSideActions={false}
          leftSideActions={
            <PanelActionGroup
              orientation="vertical"
              items={[{id: 'telemetry', label: 'Telemetry'}]}
            />
          }
        >
          <p>Body</p>
        </Panel>
      );

      expect(container.querySelector('.nb-panel__side--left')).toBeTruthy();
      expect(screen.getByRole('button', {name: 'Telemetry'})).toBeInTheDocument();
    } finally {
      rectSpy.mockRestore();
    }
  });
});
