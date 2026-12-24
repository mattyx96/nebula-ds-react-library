import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {Tooltip} from '../Tooltip.tsx';
import {Button} from '../../button/Button.tsx';
import {IconButton} from '../../button/IconButton.tsx';

const focusViaKeyboard = (element: HTMLElement) => {
  fireEvent.keyDown(document.body, {key: 'Tab'});
  fireEvent.focus(element);
};

describe('Tooltip', () => {
  it('renders trigger without tooltip when content is empty', () => {
    render(
      <Tooltip content="">
        <button type="button">Plain</button>
      </Tooltip>
    );
    expect(screen.getByRole('button', {name: 'Plain'})).toBeInTheDocument();
  });

  it('shows tooltip content on keyboard focus', async () => {
    render(
      <Tooltip content="System readout" openDelay={0} closeDelay={0}>
        <button type="button">Inspect</button>
      </Tooltip>
    );

    const trigger = screen.getByRole('button', {name: 'Inspect'});
    focusViaKeyboard(trigger);

    await waitFor(() => {
      expect(screen.getByRole('tooltip')).toHaveTextContent('System readout');
    });
  });

  it('supports optional tooltip prop on Button', async () => {
    render(<Button variant="standard" text="Sync" tooltip="Sync telemetry" />);

    focusViaKeyboard(screen.getByRole('button', {name: 'Sync'}));
    await waitFor(() => {
      expect(screen.getByRole('tooltip')).toHaveTextContent('Sync telemetry');
    });
  });

  it('auto-falls back to aria-label on IconButton and respects tooltip={null}', async () => {
    const {rerender} = render(
      <IconButton icon={<span>?</span>} aria-label="Help" />
    );

    focusViaKeyboard(screen.getByRole('button', {name: 'Help'}));
    await waitFor(() => {
      expect(screen.getByRole('tooltip')).toHaveTextContent('Help');
    });

    rerender(<IconButton icon={<span>?</span>} aria-label="Help" tooltip={null} />);
    expect(screen.getByRole('button', {name: 'Help'})).toBeInTheDocument();
  });

  it('populates aria-label from string tooltip when aria-label is omitted on IconButton', async () => {
    render(<IconButton icon={<span>*</span>} tooltip="Bookmark sector" />);

    const btn = screen.getByRole('button', {name: 'Bookmark sector'});
    expect(btn).toBeInTheDocument();
    focusViaKeyboard(btn);
    await waitFor(() => {
      expect(screen.getByRole('tooltip')).toHaveTextContent('Bookmark sector');
    });
  });
});
