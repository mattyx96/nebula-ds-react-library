import {act, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {ThemeProvider} from '../../themeProvider/ThemeProvider.tsx';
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

  it('mirrors data-nb-flash onto <html> automatically when nested inside ThemeProvider target="document"', () => {
    vi.useFakeTimers();
    render(
      <ThemeProvider target="document">
        <FlashProvider>
          <TriggerHarness tone="success" repeats={1} duration={100} />
        </FlashProvider>
      </ThemeProvider>
    );

    expect(document.documentElement.getAttribute('data-nb-flash')).toBeNull();

    fireEvent.click(screen.getByRole('button', {name: 'Trigger'}));
    expect(document.documentElement.getAttribute('data-nb-flash')).toBe('success');

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(document.documentElement.getAttribute('data-nb-flash')).toBeNull();
  });

  it('stays scoped to the wrapper when target="subtree" even inside a document ThemeProvider', () => {
    vi.useFakeTimers();
    const {container} = render(
      <ThemeProvider target="document">
        <FlashProvider target="subtree">
          <TriggerHarness tone="error" repeats={1} duration={100} />
        </FlashProvider>
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', {name: 'Trigger'}));
    expect(document.documentElement.getAttribute('data-nb-flash')).toBeNull();
    expect(container.querySelector('.nb-flash')).toHaveClass('nb-flash--error');
  });
});
