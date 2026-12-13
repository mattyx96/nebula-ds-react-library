import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {SegmentedControl} from '../SegmentedControl.tsx';

const OPTIONS = [
  {value: 'dock', label: 'Dock'},
  {value: 'impulse', label: 'Impulse'},
  {value: 'warp', label: 'Warp'},
];

describe('SegmentedControl', () => {
  it('selects options when uncontrolled', () => {
    render(<SegmentedControl label="Propulsion Mode" options={OPTIONS} defaultValue="impulse"/>);

    expect(screen.getByRole('radio', {name: 'Impulse'})).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(screen.getByRole('radio', {name: 'Warp'}));
    expect(screen.getByRole('radio', {name: 'Warp'})).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', {name: 'Impulse'})).toHaveAttribute('aria-checked', 'false');
  });

  it('invokes onValueChange in controlled mode', () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        label="Mode"
        options={OPTIONS}
        value="dock"
        onValueChange={onValueChange}
      />
    );

    fireEvent.click(screen.getByRole('radio', {name: 'Warp'}));
    expect(onValueChange).toHaveBeenCalledWith('warp');
  });
});
