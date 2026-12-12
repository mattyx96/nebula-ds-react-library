import {act, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {FlashProvider} from '../FlashProvider.tsx';
import {useFlash} from '../flashContext.ts';

const TriggerHarness = ({
  tone = 'error',
  repeats = 2,
  duration = 100,
}: {
  tone?: 'error' | 'success';
  repeats?: number;
  duration?: number;
}) => {
  const {flash} = useFlash();
  return (
    <button type="button" onClick={() => flash(tone, {repeats, duration})}>
      Trigger
    </button>
  );
};

describe('FlashProvider', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('throws when useFlash is called outside FlashProvider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<TriggerHarness />)).toThrow(
      'useFlash must be used within a <FlashProvider>'
    );
    spy.mockRestore();
  });

  it('toggles the tone class for the configured blink sequence and returns to idle', () => {
    vi.useFakeTimers();
    const {container} = render(
      <FlashProvider>
        <TriggerHarness tone="error" repeats={2} duration={100} />
      </FlashProvider>
    );

    const wrapper = container.querySelector('.nb-flash');
    expect(wrapper).toBeTruthy();
    expect(wrapper).not.toHaveClass('nb-flash--error');

    fireEvent.click(screen.getByRole('button', {name: 'Trigger'}));
    expect(wrapper).toHaveClass('nb-flash--error');

    // Blink 1 off
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(wrapper).not.toHaveClass('nb-flash--error');

    // Blink 2 on
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(wrapper).toHaveClass('nb-flash--error');

    // Blink 2 off -> settled back to idle
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(wrapper).not.toHaveClass('nb-flash--error');
  });
});
