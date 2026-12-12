import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {Switch} from '../Switch.tsx';

describe('Switch', () => {
  it('toggles uncontrolled state and updates aria-checked', () => {
    render(<Switch label="Deflector Array" description="Primary hull field"/>);
    const control = screen.getByRole('switch', {name: 'Deflector Array'});

    expect(control).toHaveAttribute('aria-checked', 'false');
    expect(control).toHaveTextContent('OFF');

    fireEvent.click(control);
    expect(control).toHaveAttribute('aria-checked', 'true');
    expect(control).toHaveTextContent('ON');
  });

  it('supports controlled checked state and onCheckedChange', () => {
    const onCheckedChange = vi.fn();
    render(<Switch label="Relay" checked={true} onCheckedChange={onCheckedChange}/>);
    const control = screen.getByRole('switch', {name: 'Relay'});

    expect(control).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(control);
    expect(onCheckedChange).toHaveBeenCalledWith(false);
  });

  it('respects disabled', () => {
    const onCheckedChange = vi.fn();
    render(<Switch label="Locked" disabled onCheckedChange={onCheckedChange}/>);
    const control = screen.getByRole('switch', {name: 'Locked'});

    expect(control).toBeDisabled();
    fireEvent.click(control);
    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});
