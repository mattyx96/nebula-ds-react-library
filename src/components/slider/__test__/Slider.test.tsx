import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {Slider} from '../Slider.tsx';

describe('Slider', () => {
  it('renders label, live readout, and updates via range input or detent stops', () => {
    const onValueChange = vi.fn();
    render(
      <Slider
        label="Thruster Output"
        defaultValue={50}
        stops={[0, 25, 50, 75, 100]}
        onValueChange={onValueChange}
      />
    );

    const slider = screen.getByLabelText('Thruster Output');
    expect(slider).toHaveValue('50');

    fireEvent.change(slider, {target: {value: '80'}});
    expect(slider).toHaveValue('80');
    expect(onValueChange).toHaveBeenCalledWith(80);

    fireEvent.click(screen.getByRole('button', {name: '25%'}));
    expect(slider).toHaveValue('25');
    expect(onValueChange).toHaveBeenCalledWith(25);
  });
});
