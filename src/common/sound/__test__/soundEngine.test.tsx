import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {clampVolume, normalizeSoundConfig, playSoundCue} from '../soundEngine.ts';
import {ThemeProvider} from '../../../components/themeProvider/ThemeProvider.tsx';
import {useSound} from '../../../components/themeProvider/themeContext.ts';

const SoundProbe = () => {
  const {enabled, volume} = useSound();
  return <span data-testid="sound-state">{`${enabled}:${volume}`}</span>;
};

describe('soundEngine', () => {
  it('normalizes sound config safely with orbital enabled by default', () => {
    expect(normalizeSoundConfig()).toEqual({enabled: true, volume: 0.35, theme: 'orbital'});
    expect(normalizeSoundConfig(false)).toEqual({enabled: false, volume: 0.35, theme: 'orbital'});
    expect(normalizeSoundConfig(true)).toEqual({enabled: true, volume: 0.35, theme: 'orbital'});
    expect(normalizeSoundConfig({enabled: true, volume: 2, theme: 'lcars'})).toEqual({
      enabled: true,
      volume: 1,
      theme: 'lcars',
    });
    expect(normalizeSoundConfig({enabled: true, volume: -1, theme: 'orbital'})).toEqual({
      enabled: true,
      volume: 0,
      theme: 'orbital',
    });
    expect(clampVolume(NaN)).toBe(0.35);
  });

  it('safely no-ops playSoundCue in jsdom without AudioContext', () => {
    expect(() => playSoundCue('click', 0.4, 'nasapunk')).not.toThrow();
    expect(() => playSoundCue('switchOn', 0.4, 'lcars')).not.toThrow();
    expect(() => playSoundCue('open', 0.4, 'orbital')).not.toThrow();
    expect(() => playSoundCue('error', 0, 'terminal')).not.toThrow();
  });

  it('defaults to enabled inside ThemeProvider and supports disabling via sound={false}', () => {
    const {rerender} = render(
      <ThemeProvider>
        <SoundProbe />
      </ThemeProvider>
    );
    expect(screen.getByTestId('sound-state')).toHaveTextContent('true:0.35');

    rerender(
      <ThemeProvider sound={false}>
        <SoundProbe />
      </ThemeProvider>
    );
    expect(screen.getByTestId('sound-state')).toHaveTextContent('false:0.35');

    rerender(
      <ThemeProvider sound={{enabled: true, volume: 0.5}}>
        <SoundProbe />
      </ThemeProvider>
    );
    expect(screen.getByTestId('sound-state')).toHaveTextContent('true:0.5');
  });
});
