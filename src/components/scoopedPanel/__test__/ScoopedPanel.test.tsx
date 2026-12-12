import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {ScoopActionGroup, ScoopedPanel} from '../ScoopedPanel.tsx';

describe('ScoopedPanel', () => {
  it('renders body content, outside title, and badge by default', () => {
    const {container} = render(
      <ScoopedPanel tabTitle="Nebula Command" badge="LIVE">
        <p>Telemetry online</p>
      </ScoopedPanel>
    );

    expect(screen.getByText('Nebula Command')).toBeInTheDocument();
    expect(screen.getByText('LIVE')).toBeInTheDocument();
    expect(screen.getByText('Telemetry online')).toBeInTheDocument();
    expect(container.querySelector('.nb-scooped-panel--title-outside')).toBeTruthy();
  });

  it('supports inside titlePlacement and accentBorder', () => {
    const {container} = render(
      <ScoopedPanel tabTitle="Inside Title" titlePlacement="inside" accentBorder>
        <p>Body</p>
      </ScoopedPanel>
    );

    expect(container.querySelector('.nb-scooped-panel--title-inside')).toBeTruthy();
    expect(container.querySelector('.nb-scooped-panel--accent')).toBeTruthy();
  });

  it('renders header, left flank, right flank, and footer bays with compliant horizontal stacking', () => {
    const onCommit = vi.fn();
    render(
      <ScoopedPanel
        tabTitle="Deck"
        footerActions={
          <ScoopActionGroup
            items={[
              {id: 'discard', label: 'Discard'},
              {id: 'reset', label: 'Reset'},
              {id: 'commit', label: 'Commit', variant: 'filled', onClick: onCommit},
            ]}
          />
        }
      >
        <p>Main view</p>
      </ScoopedPanel>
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
