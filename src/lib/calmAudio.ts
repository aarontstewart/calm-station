import type { AudioPlaybackState, SoundscapeId } from '../types/app';

const CROSSFADE_SECONDS = 1.2;

type StateListener = (state: AudioPlaybackState) => void;

interface ActiveSoundscapeHandle {
  id: SoundscapeId;
  gain: GainNode;
  cleanup: () => void;
}

interface ActiveLocalHandle {
  id: string;
  audio: HTMLAudioElement;
  gain: GainNode | null;
  source: MediaElementAudioSourceNode | null;
  fadeTimer: number | null;
}

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let chimesGain: GainNode | null = null;
let pinkNoiseBuffer: AudioBuffer | null = null;

let volumeCeiling = 0.75;
let soundscapeVolume = 0.65;

let activeSoundscape: ActiveSoundscapeHandle | null = null;
let activeLocal: ActiveLocalHandle | null = null;

const listeners = new Set<StateListener>();

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getEffectiveMediaGain(): number {
  return clamp(soundscapeVolume * volumeCeiling, 0, 1);
}

function getEffectiveChimesGain(): number {
  return clamp(volumeCeiling * 0.42, 0.05, 0.5);
}

function getAudioContextClass(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function ensureContext(): AudioContext | null {
  const Ctx = getAudioContextClass();
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = getEffectiveMediaGain();
    masterGain.connect(audioCtx.destination);

    chimesGain = audioCtx.createGain();
    chimesGain.gain.value = getEffectiveChimesGain();
    chimesGain.connect(audioCtx.destination);
  }

  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {
      // Browser may require a direct user gesture before resuming
    });
  }

  return audioCtx;
}

function getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (pinkNoiseBuffer && pinkNoiseBuffer.sampleRate === ctx.sampleRate) {
    return pinkNoiseBuffer;
  }

  const length = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.153852;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      data[i] = pink * 0.045;
    }
  }

  pinkNoiseBuffer = buffer;
  return buffer;
}

function notifyListeners(): void {
  const snapshot = getAudioState();
  for (const listener of listeners) {
    try {
      listener(snapshot);
    } catch {
      // Keep notifying remaining subscribers
    }
  }
}

export function getAudioState(): AudioPlaybackState {
  if (activeSoundscape) {
    return {
      isPlaying: true,
      activeKind: 'soundscape',
      activeSoundscape: activeSoundscape.id,
      activeLocalTrackId: null,
      volumeCeiling,
      soundscapeVolume,
    };
  }
  if (activeLocal) {
    return {
      isPlaying: true,
      activeKind: 'local',
      activeSoundscape: null,
      activeLocalTrackId: activeLocal.id,
      volumeCeiling,
      soundscapeVolume,
    };
  }
  return {
    isPlaying: false,
    activeKind: 'none',
    activeSoundscape: null,
    activeLocalTrackId: null,
    volumeCeiling,
    soundscapeVolume,
  };
}

export function subscribeAudioState(listener: StateListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setVolumeCeiling(value: number): void {
  volumeCeiling = clamp(value, 0.1, 1.0);
  if (audioCtx && masterGain && chimesGain) {
    const now = audioCtx.currentTime;
    masterGain.gain.setTargetAtTime(getEffectiveMediaGain(), now, 0.08);
    chimesGain.gain.setTargetAtTime(getEffectiveChimesGain(), now, 0.08);
  }
  if (activeLocal && !activeLocal.gain) {
    activeLocal.audio.volume = getEffectiveMediaGain();
  }
  notifyListeners();
}

export function getVolumeCeiling(): number {
  return volumeCeiling;
}

export function setSoundscapeVolume(value: number): void {
  soundscapeVolume = clamp(value, 0.0, 1.0);
  if (audioCtx && masterGain) {
    const now = audioCtx.currentTime;
    masterGain.gain.setTargetAtTime(getEffectiveMediaGain(), now, 0.08);
  }
  if (activeLocal && !activeLocal.gain) {
    activeLocal.audio.volume = getEffectiveMediaGain();
  }
  notifyListeners();
}

export function getSoundscapeVolume(): number {
  return soundscapeVolume;
}

export function getActiveSoundscape(): SoundscapeId | null {
  return activeSoundscape ? activeSoundscape.id : null;
}

// ---------------------------------------------------------------------------
// Gentle UI & Game Feedback Synths (warm, matte, zero startling transients)
// ---------------------------------------------------------------------------

function scheduleWarmTone(
  ctx: AudioContext,
  destination: AudioNode,
  freq: number,
  startTime: number,
  duration: number,
  peakGain: number,
  type: OscillatorType = 'sine'
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.03);
}

export function playTap(): void {
  const ctx = ensureContext();
  if (!ctx || !chimesGain) return;
  const now = ctx.currentTime;
  scheduleWarmTone(ctx, chimesGain, 330, now, 0.11, 0.32, 'sine');
  scheduleWarmTone(ctx, chimesGain, 660, now, 0.06, 0.08, 'triangle');
}

const DRUM_PENTATONIC_HZ = [220, 246.94, 293.66, 329.63, 392.0, 440.0];

export function playDrumBeat(stepIndex = 0): void {
  const ctx = ensureContext();
  if (!ctx || !chimesGain) return;
  const now = ctx.currentTime;

  const idx =
    ((Math.floor(stepIndex) % DRUM_PENTATONIC_HZ.length) +
      DRUM_PENTATONIC_HZ.length) %
    DRUM_PENTATONIC_HZ.length;
  const noteHz = DRUM_PENTATONIC_HZ[idx];

  // Warm woodblock resonance
  scheduleWarmTone(ctx, chimesGain, noteHz, now, 0.22, 0.42, 'triangle');
  scheduleWarmTone(ctx, chimesGain, noteHz * 1.5, now, 0.09, 0.12, 'sine');

  // Soft low hand-drum body
  const bodyOsc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  bodyOsc.type = 'sine';
  bodyOsc.frequency.setValueAtTime(125, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(68, now + 0.14);

  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.linearRampToValueAtTime(0.38, now + 0.01);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

  bodyOsc.connect(bodyGain);
  bodyGain.connect(chimesGain);
  bodyOsc.start(now);
  bodyOsc.stop(now + 0.2);
}

export function playSuccess(): void {
  const ctx = ensureContext();
  if (!ctx || !chimesGain) return;
  const now = ctx.currentTime;

  // Warm two-to-three note sage chord (C4 -> E4 -> G4)
  scheduleWarmTone(ctx, chimesGain, 261.63, now, 0.62, 0.26, 'sine');
  scheduleWarmTone(ctx, chimesGain, 329.63, now + 0.09, 0.66, 0.24, 'sine');
  scheduleWarmTone(ctx, chimesGain, 392.0, now + 0.18, 0.72, 0.2, 'triangle');
}

export function playGentleHint(): void {
  const ctx = ensureContext();
  if (!ctx || !chimesGain) return;
  const now = ctx.currentTime;

  // Soft wooden descending nudge — never harsh or buzzer-like
  scheduleWarmTone(ctx, chimesGain, 246.94, now, 0.22, 0.22, 'sine');
  scheduleWarmTone(ctx, chimesGain, 220.0, now + 0.11, 0.28, 0.18, 'sine');
}

export function playWrapUp(): void {
  const ctx = ensureContext();
  if (!ctx || !chimesGain) return;
  const now = ctx.currentTime;

  // Quiet descending lullaby triad (G4 -> E4 -> C4)
  scheduleWarmTone(ctx, chimesGain, 392.0, now, 0.55, 0.2, 'sine');
  scheduleWarmTone(ctx, chimesGain, 329.63, now + 0.2, 0.65, 0.2, 'sine');
  scheduleWarmTone(ctx, chimesGain, 261.63, now + 0.42, 0.9, 0.24, 'sine');
}

// ---------------------------------------------------------------------------
// 4 Procedural Offline Soundscapes with Smooth 1.2s Cross-Fade
// ---------------------------------------------------------------------------

function createWarmRain(
  ctx: AudioContext,
  output: GainNode
): () => void {
  const buffer = getPinkNoiseBuffer(ctx);

  const bedSource = ctx.createBufferSource();
  bedSource.buffer = buffer;
  bedSource.loop = true;

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 880;
  lowpass.Q.value = 0.65;

  const bedGain = ctx.createGain();
  bedGain.gain.value = 0.85;

  bedSource.connect(lowpass);
  lowpass.connect(bedGain);
  bedGain.connect(output);

  // Subtle soft droplet shimmer layer
  const dropSource = ctx.createBufferSource();
  dropSource.buffer = buffer;
  dropSource.loop = true;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.value = 1750;
  bandpass.Q.value = 1.4;

  const dropGain = ctx.createGain();
  dropGain.gain.value = 0.12;

  const dropLfo = ctx.createOscillator();
  dropLfo.type = 'sine';
  dropLfo.frequency.value = 0.18;
  const dropLfoDepth = ctx.createGain();
  dropLfoDepth.gain.value = 0.05;
  dropLfo.connect(dropLfoDepth);
  dropLfoDepth.connect(dropGain.gain);

  dropSource.connect(bandpass);
  bandpass.connect(dropGain);
  dropGain.connect(output);

  bedSource.start();
  dropSource.start();
  dropLfo.start();

  return () => {
    try {
      bedSource.stop();
      dropSource.stop();
      dropLfo.stop();
    } catch {
      // Already stopped
    }
    bedSource.disconnect();
    dropSource.disconnect();
    dropLfo.disconnect();
    lowpass.disconnect();
    bandpass.disconnect();
    bedGain.disconnect();
    dropGain.disconnect();
    dropLfoDepth.disconnect();
  };
}

function createSoftDrift(
  ctx: AudioContext,
  output: GainNode
): () => void {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 460;
  filter.Q.value = 0.7;

  const padGain = ctx.createGain();
  padGain.gain.value = 0.24;

  filter.connect(padGain);
  padGain.connect(output);

  // Slow breathing LFO on filter cutoff (10s period)
  const breathLfo = ctx.createOscillator();
  breathLfo.type = 'sine';
  breathLfo.frequency.value = 0.1;
  const breathDepth = ctx.createGain();
  breathDepth.gain.value = 150;
  breathLfo.connect(breathDepth);
  breathDepth.connect(filter.frequency);
  breathLfo.start();

  // Warm Cmaj9 chord tones with gentle detuning
  const freqs = [130.81, 196.0, 246.94, 293.66];
  const oscs: OscillatorNode[] = [];
  const gains: GainNode[] = [];

  freqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.value = freq;
    osc.detune.value = (idx - 1.5) * 4;

    const g = ctx.createGain();
    g.gain.value = idx === 0 ? 0.38 : 0.22;

    osc.connect(g);
    g.connect(filter);
    osc.start();

    oscs.push(osc);
    gains.push(g);
  });

  return () => {
    try {
      breathLfo.stop();
      for (const osc of oscs) osc.stop();
    } catch {
      // Already stopped
    }
    breathLfo.disconnect();
    breathDepth.disconnect();
    for (const osc of oscs) osc.disconnect();
    for (const g of gains) g.disconnect();
    filter.disconnect();
    padGain.disconnect();
  };
}

function createOceanWaves(
  ctx: AudioContext,
  output: GainNode
): () => void {
  const buffer = getPinkNoiseBuffer(ctx);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 410;
  lowpass.Q.value = 0.8;

  const swellGain = ctx.createGain();
  swellGain.gain.value = 0.62;

  // Primary 8-second wave swell
  const waveLfo = ctx.createOscillator();
  waveLfo.type = 'sine';
  waveLfo.frequency.value = 0.125;

  const freqDepth = ctx.createGain();
  freqDepth.gain.value = 240;
  waveLfo.connect(freqDepth);
  freqDepth.connect(lowpass.frequency);

  const gainDepth = ctx.createGain();
  gainDepth.gain.value = 0.28;
  waveLfo.connect(gainDepth);
  gainDepth.connect(swellGain.gain);

  // Subtle 13-second secondary drift for natural surf rhythm
  const driftLfo = ctx.createOscillator();
  driftLfo.type = 'sine';
  driftLfo.frequency.value = 0.076;
  const driftDepth = ctx.createGain();
  driftDepth.gain.value = 90;
  driftLfo.connect(driftDepth);
  driftDepth.connect(lowpass.frequency);

  source.connect(lowpass);
  lowpass.connect(swellGain);
  swellGain.connect(output);

  source.start();
  waveLfo.start();
  driftLfo.start();

  return () => {
    try {
      source.stop();
      waveLfo.stop();
      driftLfo.stop();
    } catch {
      // Already stopped
    }
    source.disconnect();
    waveLfo.disconnect();
    driftLfo.disconnect();
    freqDepth.disconnect();
    gainDepth.disconnect();
    driftDepth.disconnect();
    lowpass.disconnect();
    swellGain.disconnect();
  };
}

function createQuietChimes(
  ctx: AudioContext,
  output: GainNode
): () => void {
  const buffer = getPinkNoiseBuffer(ctx);
  const airSource = ctx.createBufferSource();
  airSource.buffer = buffer;
  airSource.loop = true;

  const airFilter = ctx.createBiquadFilter();
  airFilter.type = 'lowpass';
  airFilter.frequency.value = 500;

  const airGain = ctx.createGain();
  airGain.gain.value = 0.16;

  airSource.connect(airFilter);
  airFilter.connect(airGain);
  airGain.connect(output);
  airSource.start();

  const chimeNotes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  let stopped = false;
  let timerId: number | null = null;
  let lastIndex = -1;

  const ringNextChime = () => {
    if (stopped) return;
    let idx = Math.floor(Math.random() * chimeNotes.length);
    if (idx === lastIndex) {
      idx = (idx + 2) % chimeNotes.length;
    }
    lastIndex = idx;

    const now = ctx.currentTime;
    const freq = chimeNotes[idx];
    scheduleWarmTone(ctx, output, freq, now, 3.4, 0.14, 'sine');
    scheduleWarmTone(ctx, output, freq * 2, now, 1.8, 0.035, 'sine');

    const delayMs = 2400 + Math.floor(Math.random() * 2200);
    timerId = window.setTimeout(ringNextChime, delayMs);
  };

  // Gentle opening chime shortly after fade begins
  timerId = window.setTimeout(ringNextChime, 450);

  return () => {
    stopped = true;
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
    try {
      airSource.stop();
    } catch {
      // Already stopped
    }
    airSource.disconnect();
    airFilter.disconnect();
    airGain.disconnect();
  };
}

function fadeOutSoundscapeHandle(handle: ActiveSoundscapeHandle): void {
  if (!audioCtx) {
    handle.cleanup();
    return;
  }
  const now = audioCtx.currentTime;
  try {
    handle.gain.gain.cancelScheduledValues(now);
    handle.gain.gain.setValueAtTime(
      Math.max(handle.gain.gain.value, 0.0001),
      now
    );
    handle.gain.gain.linearRampToValueAtTime(0.0001, now + CROSSFADE_SECONDS);
  } catch {
    // Ignore scheduling edge errors
  }

  window.setTimeout(() => {
    handle.cleanup();
    try {
      handle.gain.disconnect();
    } catch {
      // Already disconnected
    }
  }, Math.round(CROSSFADE_SECONDS * 1000) + 120);
}

function fadeOutLocalHandle(handle: ActiveLocalHandle): void {
  if (handle.fadeTimer !== null) {
    window.clearTimeout(handle.fadeTimer);
    handle.fadeTimer = null;
  }

  if (audioCtx && handle.gain) {
    const now = audioCtx.currentTime;
    try {
      handle.gain.gain.cancelScheduledValues(now);
      handle.gain.gain.setValueAtTime(
        Math.max(handle.gain.gain.value, 0.0001),
        now
      );
      handle.gain.gain.linearRampToValueAtTime(0.0001, now + 0.8);
    } catch {
      // Ignore scheduling edge errors
    }
    handle.fadeTimer = window.setTimeout(() => {
      handle.audio.pause();
      handle.audio.src = '';
      try {
        handle.source?.disconnect();
        handle.gain?.disconnect();
      } catch {
        // Already disconnected
      }
    }, 860);
  } else {
    handle.audio.pause();
    handle.audio.src = '';
  }
}

export function startSoundscape(id: SoundscapeId): void {
  if (activeSoundscape && activeSoundscape.id === id) {
    ensureContext();
    return;
  }

  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  if (activeLocal) {
    fadeOutLocalHandle(activeLocal);
    activeLocal = null;
  }

  if (activeSoundscape) {
    fadeOutSoundscapeHandle(activeSoundscape);
    activeSoundscape = null;
  }

  const scapeGain = ctx.createGain();
  const now = ctx.currentTime;
  scapeGain.gain.setValueAtTime(0.0001, now);
  scapeGain.gain.linearRampToValueAtTime(1.0, now + CROSSFADE_SECONDS);
  scapeGain.connect(masterGain);

  let cleanup: () => void;
  switch (id) {
    case 'warm-rain':
      cleanup = createWarmRain(ctx, scapeGain);
      break;
    case 'soft-drift':
      cleanup = createSoftDrift(ctx, scapeGain);
      break;
    case 'ocean-waves':
      cleanup = createOceanWaves(ctx, scapeGain);
      break;
    case 'quiet-chimes':
      cleanup = createQuietChimes(ctx, scapeGain);
      break;
  }

  activeSoundscape = {
    id,
    gain: scapeGain,
    cleanup,
  };

  notifyListeners();
}

export function stopSoundscape(): void {
  if (!activeSoundscape) return;
  fadeOutSoundscapeHandle(activeSoundscape);
  activeSoundscape = null;
  notifyListeners();
}

export async function startLocalTrack(
  id: string,
  blobUrl: string
): Promise<void> {
  if (activeSoundscape) {
    fadeOutSoundscapeHandle(activeSoundscape);
    activeSoundscape = null;
  }

  if (activeLocal) {
    fadeOutLocalHandle(activeLocal);
    activeLocal = null;
  }

  const audio = new Audio();
  audio.src = blobUrl;
  audio.loop = true;
  audio.preload = 'auto';

  const ctx = ensureContext();
  let gain: GainNode | null = null;
  let source: MediaElementAudioSourceNode | null = null;

  if (ctx && masterGain) {
    try {
      source = ctx.createMediaElementSource(audio);
      gain = ctx.createGain();
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(1.0, now + 0.8);
      source.connect(gain);
      gain.connect(masterGain);
    } catch {
      audio.volume = getEffectiveMediaGain();
      gain = null;
      source = null;
    }
  } else {
    audio.volume = getEffectiveMediaGain();
  }

  const handle: ActiveLocalHandle = {
    id,
    audio,
    gain,
    source,
    fadeTimer: null,
  };

  activeLocal = handle;
  notifyListeners();

  try {
    await audio.play();
  } catch {
    if (activeLocal === handle) {
      fadeOutLocalHandle(handle);
      activeLocal = null;
      notifyListeners();
    }
  }
}

export function stopAllMedia(): void {
  let changed = false;
  if (activeSoundscape) {
    fadeOutSoundscapeHandle(activeSoundscape);
    activeSoundscape = null;
    changed = true;
  }
  if (activeLocal) {
    fadeOutLocalHandle(activeLocal);
    activeLocal = null;
    changed = true;
  }
  if (changed) {
    notifyListeners();
  }
}
