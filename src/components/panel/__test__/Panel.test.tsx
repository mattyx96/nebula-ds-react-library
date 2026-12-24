import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {Panel, PanelActionGroup} from '../Panel.tsx';
import {buildUnifiedPanelHull} from '../panelHull.ts';
import {panelOutlineVariants, panelSurfaceVariants} from '../../../variants/panel';

describe('Panel', () => {
  it('renders flat mode with body, optional title, and optional actions without sculpted hull overhead', () => {
    const {container} = render(
      <Panel
        scooped={false}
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
          <Panel scooped={false} surface={surface} outline={outline}>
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
        <Panel scooped={false} onClick={panelClick}>
          <span>Clickable</span>
        </Panel>
      </div>
    );

    fireEvent.click(screen.getByText('Clickable'));
    expect(panelClick).toHaveBeenCalledTimes(1);
    expect(parentClick).not.toHaveBeenCalled();
  });

  it('supports flat prop as an alias for scooped={false}', () => {
    const {container} = render(
      <Panel flat title="Flat Alias">
        <p>Flat body</p>
      </Panel>
    );

    expect(screen.getByText('Flat Alias')).toBeInTheDocument();
    expect(container.querySelector('.nb-panel--scooped')).toBeNull();
    expect(container.querySelector('.nb-panel__inner')).toBeTruthy();
  });

  it('drives outline, size, title hierarchy, and nesting step-down from surface', () => {
    const {container} = render(
      <Panel surface="elevated" title="Outer">
        <Panel title="Inner Scooped">
          <Panel title="Well Scooped">
            <span>Deep</span>
          </Panel>
        </Panel>
        <Panel scooped={false} title="Inner Flat">
          <Panel flat>
            <span>Deep Flat</span>
          </Panel>
        </Panel>
      </Panel>
    );

    const scoopedPanels = container.querySelectorAll('.nb-panel--scooped');
    expect(scoopedPanels[0]).toHaveClass(
      'nb-panel--hull-surface-elevated',
      'nb-panel--hull-outline-500',
      'nb-panel--hull-size-L'
    );
    expect(scoopedPanels[1]).toHaveClass(
      'nb-panel--hull-surface-default',
      'nb-panel--hull-outline-200',
      'nb-panel--hull-size-M'
    );
    expect(scoopedPanels[2]).toHaveClass(
      'nb-panel--hull-surface-subtle',
      'nb-panel--hull-outline-200',
      'nb-panel--hull-size-S'
    );

    const flatPanels = container.querySelectorAll('.nb-panel__inner');
    expect(flatPanels[0]).toHaveClass(
      'nb-panel--surface-default',
      'nb-panel--outline-200',
      'nb-panel--size-M'
    );
    expect(flatPanels[1]).toHaveClass(
      'nb-panel--surface-subtle',
      'nb-panel--outline-200',
      'nb-panel--size-S'
    );

    expect(screen.getByText('Outer')).toHaveClass('nb-text--header4');
    expect(screen.getByText('Inner Scooped')).toHaveClass('nb-text--header5');
    expect(screen.getByText('Inner Flat')).toHaveClass('nb-text--header5');
    expect(screen.getByText('Well Scooped')).toHaveClass('nb-text--header6');
  });

  it('defaults to sculpted default tier (surface=default, outline=200, size=M) with outside title', () => {
    const {container} = render(
      <Panel title="Nebula Command">
        <p>Telemetry online</p>
      </Panel>
    );

    expect(screen.getByText('Nebula Command')).toBeInTheDocument();
    expect(screen.getByText('Telemetry online')).toBeInTheDocument();
    expect(container.querySelector('.nb-panel--scooped')).toBeTruthy();
    expect(container.querySelector('.nb-panel--title-outside')).toBeTruthy();
    expect(container.querySelector('.nb-panel--hull-surface-default')).toBeTruthy();
    expect(container.querySelector('.nb-panel--hull-outline-200')).toBeTruthy();
    expect(container.querySelector('.nb-panel--hull-size-M')).toBeTruthy();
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

  it('supports as="form" with onSubmit and type="submit" in footerActions', () => {
    const onSubmit = vi.fn((event) => event.preventDefault());
    const {container} = render(
      <Panel
        as="form"
        onSubmit={onSubmit}
        title="Form Panel"
        footerActions={
          <PanelActionGroup
            items={[{id: 'submit', type: 'submit', variant: 'filled', label: 'Submit'}]}
          />
        }
      >
        <input aria-label="Name" defaultValue="Enterprise"/>
      </Panel>
    );

    const form = container.querySelector('form');
    expect(form).toBeTruthy();
    const submitBtn = screen.getByRole('button', {name: 'Submit'});
    expect(submitBtn).toHaveAttribute('type', 'submit');
    fireEvent.click(submitBtn);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('supports interactive clickable flat panels with keyboard activation', () => {
    const onSelect = vi.fn();
    render(
      <Panel flat interactive onClick={onSelect}>
        <span>Clickable note</span>
      </Panel>
    );

    const card = screen.getByRole('button');
    expect(card).toHaveClass('nb-panel--interactive');
    fireEvent.click(card);
    fireEvent.keyDown(card, {key: 'Enter'});
    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  it('merges overflowItems into a single three-dots overflow trigger in PanelActionGroup', () => {
    render(
      <Panel
        title="Workspace"
        headerActions={
          <PanelActionGroup
            overflowLabel="Workspace actions"
            items={[{id: 'new', label: 'New'}]}
            overflowItems={[{id: 'dup', label: 'Duplicate'}]}
          />
        }
      >
        <p>Body</p>
      </Panel>
    );

    expect(screen.getByRole('button', {name: 'New'})).toBeInTheDocument();
    expect(screen.getAllByRole('button', {name: 'Workspace actions'})).toHaveLength(1);
  });

  it('observes border-box size and resyncs SVG viewBox when bay padding expands height', () => {
    const observedOptions: Array<ResizeObserverOptions | undefined> = [];
    const OriginalResizeObserver = globalThis.ResizeObserver;

    class RecordingResizeObserver {
      observe(_target: Element, options?: ResizeObserverOptions) {
        observedOptions.push(options);
      }
      unobserve() {}
      disconnect() {}
    }

    globalThis.ResizeObserver = RecordingResizeObserver as unknown as typeof ResizeObserver;

    const rectSpy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        if (this.classList.contains('nb-panel--scooped')) {
          const padTop = parseFloat(this.style.paddingTop || '0');
          const padBottom = parseFloat(this.style.paddingBottom || '0');
          const height = 120 + padTop + padBottom;
          return {
            width: 520,
            height,
            top: 0,
            left: 0,
            bottom: height,
            right: 520,
            x: 0,
            y: 0,
            toJSON: () => ({}),
          };
        }
        if (this.classList.contains('nb-panel__bay')) {
          return {
            width: 120,
            height: 36,
            top: 0,
            left: 0,
            bottom: 36,
            right: 120,
            x: 0,
            y: 0,
            toJSON: () => ({}),
          };
        }
        return {
          width: 0,
          height: 0,
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        };
      });

    try {
      const {container} = render(
        <Panel
          surface="elevated"
          size="M"
          titlePlacement="inside"
          title="Dialog Hull"
          headerActions={<button type="button">Close</button>}
          footerActions={<button type="button">Confirm</button>}
        >
          <p>Body</p>
        </Panel>
      );

      expect(observedOptions.length).toBeGreaterThan(0);
      expect(observedOptions.every((opt) => opt?.box === 'border-box')).toBe(true);

      const root = container.querySelector('.nb-panel--scooped') as HTMLElement;
      const svg = container.querySelector('.nb-panel__svg') as SVGSVGElement;
      const expectedHeight =
        120 +
        parseFloat(root.style.paddingTop || '0') +
        parseFloat(root.style.paddingBottom || '0');

      expect(svg.getAttribute('viewBox')).toBe(`0 0 520 ${expectedHeight}`);
    } finally {
      rectSpy.mockRestore();
      globalThis.ResizeObserver = OriginalResizeObserver;
    }
  });

  it('never overlaps top-left title cove and left side bay arcs across radius 0..24', () => {
    for (let radius = 0; radius <= 24; radius += 1) {
      const path = buildUnifiedPanelHull({
        width: 800,
        height: 500,
        strokeWidth: 2,
        radius,
        titlePlacement: 'outside',
        sameRowHeader: true,
        hasTitle: true,
        tabW: 180,
        tabH: 52,
        hdrW: 160,
        hdrH: 52,
        leftSideW: 64,
        leftSideH: 120,
        leftSideY: 60,
        rightSideW: 64,
        rightSideH: 120,
        rightSideY: 60,
        ftrW: 180,
        ftrH: 52,
        footerAlign: 'right',
      });

      const moveMatch = path.match(/^M\s+[\d.-]+\s+([\d.-]+)/);
      const lastArcMatch = [
        ...path.matchAll(/A\s+[\d.-]+\s+[\d.-]+\s+0\s+0\s+[01]\s+[\d.-]+\s+([\d.-]+)/g),
      ].pop();
      expect(moveMatch).toBeTruthy();
      expect(lastArcMatch).toBeTruthy();
      const topLeftArcEndY = Number(moveMatch![1]);
      const leftSideArcStartY = Number(lastArcMatch![1]);
      expect(leftSideArcStartY).toBeGreaterThanOrEqual(topLeftArcEndY + 4);
    }
  });
});
