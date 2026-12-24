/**
 * Nebula hardware sound engine — lightweight Web Audio API synthesizer for
 * sci-fi / NASA-punk tactile audio feedback across multiple sound themes.
 *
 * Zero external audio assets. Silently no-ops in SSR, jsdom, or restricted
 * autoplay environments.
 */

export const soundThemes = ['nasapunk', 'lcars', 'orbital', 'terminal'] as const;

export type SoundTheme = (typeof soundThemes)[number];

export type SoundCue =
  | 'click'
  | 'clickPrimary'
  | 'switchOn'
  | 'switchOff'
  | 'detent'
  | 'tick'
  | 'open'
  | 'close'
  | 'success'
  | 'error'
  | 'warning'
  | 'info';

export interface SoundConfig {
  /** Enables tactile hardware audio feedback (defaults to `true`). */
  enabled?: boolean;
  /** Master gain multiplier between `0` and `1` (defaults to `0.35`). */
  volume?: number;
  /** Active sound theme (defaults to `'orbital'`). */
  theme?: SoundTheme;
}

const DEFAULT_VOLUME = 0.35;
const DEFAULT_THEME: SoundTheme = 'orbital';
const MIN_TICK_INTERVAL_MS = 45;

let sharedCtx: AudioContext | null = null;
let lastTickAt = 0;

export const clampVolume = (volume: number | undefined): number => {
  if (volume === undefined || !Number.isFinite(volume)) return DEFAULT_VOLUME;
  return Math.max(0, Math.min(1, volume));
};

export const normalizeSoundConfig = (
  sound?: boolean | SoundConfig
): Required<SoundConfig> => {
  if (sound === false) return {enabled: false, volume: DEFAULT_VOLUME, theme: DEFAULT_THEME};
  if (sound === undefined || sound === true) {
    return {enabled: true, volume: DEFAULT_VOLUME, theme: DEFAULT_THEME};
  }
  return {
    enabled: sound.enabled ?? true,
    volume: clampVolume(sound.volume),
    theme: sound.theme ?? DEFAULT_THEME,
  };
};

const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
};

const playTone = (
  ctx: AudioContext,
  opts: {
    type: OscillatorType;
    freqStart: number;
    freqEnd?: number;
    duration: number;
    gain: number;
    delay?: number;
    attack?: number;
  }
) => {
  const now = ctx.currentTime + (opts.delay ?? 0);
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = opts.type;
  osc.frequency.setValueAtTime(opts.freqStart, now);
  if (opts.freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), now + opts.duration);
  }
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(Math.max(0.0001, opts.gain), now + (opts.attack ?? 0.004));
  env.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);
  osc.connect(env);
  env.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + opts.duration + 0.015);
};

const playNoiseClick = (ctx: AudioContext, duration: number, cutoffHz: number, gain: number) => {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = cutoffHz;
  filter.Q.value = 2.2;

  const env = ctx.createGain();
  const now = ctx.currentTime;
  env.gain.setValueAtTime(Math.max(0.0001, gain), now);
  env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(env);
  env.connect(ctx.destination);
  src.start(now);
  src.stop(now + duration + 0.005);
};

const playNasapunk = (ctx: AudioContext, cue: SoundCue, v: number) => {
  switch (cue) {
    case 'click':
      playNoiseClick(ctx, 0.028, 1900, 0.14 * v);
      playTone(ctx, {type: 'triangle', freqStart: 520, freqEnd: 240, duration: 0.03, gain: 0.08 * v});
      break;
    case 'clickPrimary':
      playNoiseClick(ctx, 0.036, 1450, 0.2 * v);
      playTone(ctx, {type: 'triangle', freqStart: 620, freqEnd: 210, duration: 0.048, gain: 0.13 * v});
      break;
    case 'switchOn':
      playNoiseClick(ctx, 0.022, 2200, 0.14 * v);
      playTone(ctx, {type: 'sine', freqStart: 520, freqEnd: 820, duration: 0.042, gain: 0.1 * v});
      break;
    case 'switchOff':
      playNoiseClick(ctx, 0.022, 1600, 0.13 * v);
      playTone(ctx, {type: 'sine', freqStart: 680, freqEnd: 410, duration: 0.042, gain: 0.09 * v});
      break;
    case 'detent':
      playNoiseClick(ctx, 0.018, 2400, 0.11 * v);
      playTone(ctx, {type: 'triangle', freqStart: 780, freqEnd: 520, duration: 0.022, gain: 0.06 * v});
      break;
    case 'tick':
      playNoiseClick(ctx, 0.012, 2900, 0.06 * v);
      break;
    case 'open':
      playTone(ctx, {type: 'sine', freqStart: 360, freqEnd: 540, duration: 0.06, gain: 0.07 * v});
      break;
    case 'close':
      playTone(ctx, {type: 'sine', freqStart: 480, freqEnd: 300, duration: 0.055, gain: 0.06 * v});
      break;
    case 'success':
      playTone(ctx, {type: 'sine', freqStart: 587, duration: 0.075, gain: 0.08 * v});
      playTone(ctx, {type: 'sine', freqStart: 880, duration: 0.11, gain: 0.08 * v, delay: 0.065});
      break;
    case 'info':
      playTone(ctx, {type: 'sine', freqStart: 660, duration: 0.085, gain: 0.065 * v});
      break;
    case 'warning':
      playTone(ctx, {type: 'triangle', freqStart: 440, duration: 0.07, gain: 0.08 * v});
      playTone(ctx, {type: 'triangle', freqStart: 392, duration: 0.09, gain: 0.08 * v, delay: 0.075});
      break;
    case 'error':
      playTone(ctx, {type: 'sawtooth', freqStart: 240, freqEnd: 185, duration: 0.12, gain: 0.06 * v});
      playTone(ctx, {type: 'sawtooth', freqStart: 190, freqEnd: 145, duration: 0.13, gain: 0.06 * v, delay: 0.09});
      break;
  }
};

/** Retro-futuristic starship bridge chirps & crisp dual-tone pips. */
const playLcars = (ctx: AudioContext, cue: SoundCue, v: number) => {
  switch (cue) {
    case 'click':
      playTone(ctx, {type: 'sine', freqStart: 1180, freqEnd: 1320, duration: 0.045, gain: 0.09 * v});
      break;
    case 'clickPrimary':
      playTone(ctx, {type: 'sine', freqStart: 980, duration: 0.045, gain: 0.1 * v});
      playTone(ctx, {type: 'sine', freqStart: 1480, duration: 0.065, gain: 0.1 * v, delay: 0.045});
      break;
    case 'switchOn':
      playTone(ctx, {type: 'sine', freqStart: 880, duration: 0.038, gain: 0.08 * v});
      playTone(ctx, {type: 'sine', freqStart: 1320, duration: 0.055, gain: 0.09 * v, delay: 0.04});
      break;
    case 'switchOff':
      playTone(ctx, {type: 'sine', freqStart: 1180, duration: 0.038, gain: 0.08 * v});
      playTone(ctx, {type: 'sine', freqStart: 740, duration: 0.055, gain: 0.08 * v, delay: 0.04});
      break;
    case 'detent':
      playTone(ctx, {type: 'sine', freqStart: 1420, duration: 0.032, gain: 0.075 * v});
      break;
    case 'tick':
      playTone(ctx, {type: 'sine', freqStart: 1680, duration: 0.018, gain: 0.045 * v});
      break;
    case 'open':
      playTone(ctx, {type: 'sine', freqStart: 720, duration: 0.045, gain: 0.075 * v});
      playTone(ctx, {type: 'sine', freqStart: 1080, duration: 0.065, gain: 0.08 * v, delay: 0.042});
      break;
    case 'close':
      playTone(ctx, {type: 'sine', freqStart: 1040, duration: 0.042, gain: 0.07 * v});
      playTone(ctx, {type: 'sine', freqStart: 660, duration: 0.06, gain: 0.07 * v, delay: 0.04});
      break;
    case 'success':
      playTone(ctx, {type: 'sine', freqStart: 1046, duration: 0.06, gain: 0.09 * v});
      playTone(ctx, {type: 'sine', freqStart: 1318, duration: 0.06, gain: 0.09 * v, delay: 0.065});
      playTone(ctx, {type: 'sine', freqStart: 1568, duration: 0.095, gain: 0.09 * v, delay: 0.13});
      break;
    case 'info':
      playTone(ctx, {type: 'sine', freqStart: 1244, duration: 0.06, gain: 0.08 * v});
      playTone(ctx, {type: 'sine', freqStart: 1244, duration: 0.06, gain: 0.06 * v, delay: 0.09});
      break;
    case 'warning':
      playTone(ctx, {type: 'triangle', freqStart: 660, duration: 0.08, gain: 0.09 * v});
      playTone(ctx, {type: 'triangle', freqStart: 520, duration: 0.095, gain: 0.09 * v, delay: 0.09});
      break;
    case 'error':
      playTone(ctx, {type: 'square', freqStart: 310, duration: 0.08, gain: 0.045 * v});
      playTone(ctx, {type: 'square', freqStart: 220, duration: 0.12, gain: 0.05 * v, delay: 0.09});
      break;
  }
};

/** Deep airy sci-fi synth pulses & soft harmonic glass swells. */
const playOrbital = (ctx: AudioContext, cue: SoundCue, v: number) => {
  switch (cue) {
    case 'click':
      playTone(ctx, {type: 'sine', freqStart: 440, freqEnd: 660, duration: 0.075, gain: 0.075 * v, attack: 0.008});
      playTone(ctx, {type: 'triangle', freqStart: 880, duration: 0.055, gain: 0.03 * v, attack: 0.006});
      break;
    case 'clickPrimary':
      playTone(ctx, {type: 'sine', freqStart: 330, freqEnd: 554, duration: 0.11, gain: 0.095 * v, attack: 0.01});
      playTone(ctx, {type: 'sine', freqStart: 659, freqEnd: 987, duration: 0.13, gain: 0.05 * v, delay: 0.03, attack: 0.012});
      break;
    case 'switchOn':
      playTone(ctx, {type: 'sine', freqStart: 392, freqEnd: 784, duration: 0.11, gain: 0.08 * v, attack: 0.01});
      break;
    case 'switchOff':
      playTone(ctx, {type: 'sine', freqStart: 698, freqEnd: 349, duration: 0.11, gain: 0.075 * v, attack: 0.01});
      break;
    case 'detent':
      playTone(ctx, {type: 'sine', freqStart: 920, freqEnd: 1180, duration: 0.055, gain: 0.055 * v, attack: 0.006});
      break;
    case 'tick':
      playTone(ctx, {type: 'sine', freqStart: 1040, duration: 0.025, gain: 0.035 * v});
      break;
    case 'open':
      playTone(ctx, {type: 'sine', freqStart: 220, freqEnd: 440, duration: 0.14, gain: 0.08 * v, attack: 0.02});
      playTone(ctx, {type: 'sine', freqStart: 440, freqEnd: 660, duration: 0.16, gain: 0.04 * v, delay: 0.03, attack: 0.02});
      break;
    case 'close':
      playTone(ctx, {type: 'sine', freqStart: 440, freqEnd: 196, duration: 0.13, gain: 0.07 * v, attack: 0.015});
      break;
    case 'success':
      playTone(ctx, {type: 'sine', freqStart: 440, duration: 0.16, gain: 0.075 * v, attack: 0.015});
      playTone(ctx, {type: 'sine', freqStart: 659, duration: 0.18, gain: 0.065 * v, delay: 0.07, attack: 0.015});
      playTone(ctx, {type: 'sine', freqStart: 987, duration: 0.22, gain: 0.055 * v, delay: 0.14, attack: 0.02});
      break;
    case 'info':
      playTone(ctx, {type: 'sine', freqStart: 587, freqEnd: 784, duration: 0.14, gain: 0.06 * v, attack: 0.015});
      break;
    case 'warning':
      playTone(ctx, {type: 'triangle', freqStart: 392, freqEnd: 349, duration: 0.16, gain: 0.07 * v, attack: 0.015});
      playTone(ctx, {type: 'triangle', freqStart: 330, freqEnd: 294, duration: 0.18, gain: 0.06 * v, delay: 0.12, attack: 0.015});
      break;
    case 'error':
      playTone(ctx, {type: 'sawtooth', freqStart: 185, freqEnd: 120, duration: 0.22, gain: 0.05 * v, attack: 0.015});
      break;
  }
};

/** Vintage phosphor telemetry terminal keys & crisp micro-beeps. */
const playTerminal = (ctx: AudioContext, cue: SoundCue, v: number) => {
  switch (cue) {
    case 'click':
      playNoiseClick(ctx, 0.014, 3400, 0.12 * v);
      playTone(ctx, {type: 'square', freqStart: 980, freqEnd: 640, duration: 0.02, gain: 0.03 * v});
      break;
    case 'clickPrimary':
      playNoiseClick(ctx, 0.02, 2800, 0.16 * v);
      playTone(ctx, {type: 'square', freqStart: 880, duration: 0.024, gain: 0.04 * v});
      playTone(ctx, {type: 'square', freqStart: 1320, duration: 0.035, gain: 0.04 * v, delay: 0.03});
      break;
    case 'switchOn':
      playTone(ctx, {type: 'square', freqStart: 620, duration: 0.02, gain: 0.035 * v});
      playTone(ctx, {type: 'square', freqStart: 1240, duration: 0.028, gain: 0.035 * v, delay: 0.025});
      break;
    case 'switchOff':
      playTone(ctx, {type: 'square', freqStart: 1040, duration: 0.02, gain: 0.032 * v});
      playTone(ctx, {type: 'square', freqStart: 520, duration: 0.028, gain: 0.032 * v, delay: 0.025});
      break;
    case 'detent':
      playNoiseClick(ctx, 0.01, 3800, 0.1 * v);
      playTone(ctx, {type: 'square', freqStart: 1200, duration: 0.015, gain: 0.025 * v});
      break;
    case 'tick':
      playTone(ctx, {type: 'square', freqStart: 1920, duration: 0.009, gain: 0.02 * v});
      break;
    case 'open':
      playTone(ctx, {type: 'square', freqStart: 480, duration: 0.02, gain: 0.03 * v});
      playTone(ctx, {type: 'square', freqStart: 720, duration: 0.02, gain: 0.03 * v, delay: 0.024});
      playTone(ctx, {type: 'square', freqStart: 960, duration: 0.026, gain: 0.03 * v, delay: 0.048});
      break;
    case 'close':
      playTone(ctx, {type: 'square', freqStart: 880, duration: 0.02, gain: 0.028 * v});
      playTone(ctx, {type: 'square', freqStart: 440, duration: 0.028, gain: 0.028 * v, delay: 0.025});
      break;
    case 'success':
      playTone(ctx, {type: 'square', freqStart: 880, duration: 0.032, gain: 0.035 * v});
      playTone(ctx, {type: 'square', freqStart: 1760, duration: 0.06, gain: 0.038 * v, delay: 0.04});
      break;
    case 'info':
      playTone(ctx, {type: 'square', freqStart: 1120, duration: 0.035, gain: 0.03 * v});
      break;
    case 'warning':
      playTone(ctx, {type: 'square', freqStart: 560, duration: 0.045, gain: 0.038 * v});
      playTone(ctx, {type: 'square', freqStart: 560, duration: 0.045, gain: 0.038 * v, delay: 0.08});
      break;
    case 'error':
      playTone(ctx, {type: 'square', freqStart: 220, duration: 0.06, gain: 0.048 * v});
      playTone(ctx, {type: 'square', freqStart: 165, duration: 0.1, gain: 0.052 * v, delay: 0.07});
      break;
  }
};

/**
 * Plays a single sci-fi sound cue in the given theme. Safe to call in SSR/jsdom.
 */
export const playSoundCue = (
  cue: SoundCue,
  volume = DEFAULT_VOLUME,
  theme: SoundTheme = DEFAULT_THEME
): void => {
  const v = clampVolume(volume);
  if (v <= 0) return;

  if (cue === 'tick') {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - lastTickAt < MIN_TICK_INTERVAL_MS) return;
    lastTickAt = nowMs;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  switch (theme) {
    case 'lcars':
      playLcars(ctx, cue, v);
      break;
    case 'orbital':
      playOrbital(ctx, cue, v);
      break;
    case 'terminal':
      playTerminal(ctx, cue, v);
      break;
    case 'nasapunk':
    default:
      playNasapunk(ctx, cue, v);
      break;
  }
};
