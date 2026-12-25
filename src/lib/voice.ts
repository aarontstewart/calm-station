const DEFAULT_VOICE_RATE = 0.88;
const NEUTRAL_PITCH = 0.96;
const TOO_LOUD_SLOWDOWN = 0.06;

type SpeakingListener = (speaking: boolean) => void;

let baseVoiceRate = DEFAULT_VOICE_RATE;
let tooLoudPace = false;
let lockedVoice: SpeechSynthesisVoice | null = null;
let speakingNow = false;
let speechGeneration = 0;
let sequenceTimer: number | null = null;

const speakingListeners = new Set<SpeakingListener>();

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getSpeechSynthesis(): SpeechSynthesis | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  return window.speechSynthesis;
}

function setSpeakingState(next: boolean): void {
  if (speakingNow === next) return;
  speakingNow = next;
  for (const cb of speakingListeners) {
    try {
      cb(speakingNow);
    } catch {
      // Keep notifying remaining listeners
    }
  }
}

function resolveLockedVoice(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
  if (lockedVoice) return lockedVoice;

  const voices = synth.getVoices();
  if (!voices || voices.length === 0) return null;

  const preferredNames = [
    'samantha',
    'google us english',
    'ava',
    'allison',
    'serena',
    'daniel',
    'karen',
    'moira',
    'aria',
    'jenny',
  ];

  const englishVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith('en')
  );
  const pool = englishVoices.length > 0 ? englishVoices : voices;

  for (const target of preferredNames) {
    const match = pool.find((v) => v.name.toLowerCase().includes(target));
    if (match) {
      lockedVoice = match;
      return lockedVoice;
    }
  }

  const localUs = pool.find(
    (v) => v.localService && v.lang.toLowerCase() === 'en-us'
  );
  lockedVoice = localUs ?? pool[0] ?? null;
  return lockedVoice;
}

// Listen once for asynchronous voice list population so the calm voice locks early
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const synth = window.speechSynthesis;
  resolveLockedVoice(synth);
  if (typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', () => {
      resolveLockedVoice(synth);
    });
  }
}

function getEffectiveRate(rateOffset = 0): number {
  const slowed = tooLoudPace ? baseVoiceRate - TOO_LOUD_SLOWDOWN : baseVoiceRate;
  return clamp(slowed + rateOffset, 0.65, 1.1);
}

function clearSequenceTimer(): void {
  if (sequenceTimer !== null) {
    window.clearTimeout(sequenceTimer);
    sequenceTimer = null;
  }
}

export function setVoiceRate(rate: number): void {
  baseVoiceRate = clamp(rate, 0.75, 1.05);
}

export function getVoiceRate(): number {
  return baseVoiceRate;
}

export function setTooLoudPace(enabled: boolean): void {
  tooLoudPace = Boolean(enabled);
}

export function getTooLoudPace(): boolean {
  return tooLoudPace;
}

export function isSpeaking(): boolean {
  return speakingNow;
}

export function subscribeSpeaking(cb: SpeakingListener): () => void {
  speakingListeners.add(cb);
  return () => {
    speakingListeners.delete(cb);
  };
}

export function stopSpeaking(): void {
  speechGeneration += 1;
  clearSequenceTimer();
  const synth = getSpeechSynthesis();
  if (synth) {
    try {
      synth.cancel();
    } catch {
      // Ignore cancel errors in restricted browsers
    }
  }
  setSpeakingState(false);
}

export interface SpeakOptions {
  onEnd?: () => void;
  rateOffset?: number;
}

export function speak(text: string, options?: SpeakOptions): void {
  const cleaned = text.trim();
  if (!cleaned) {
    options?.onEnd?.();
    return;
  }

  stopSpeaking();
  const myGen = speechGeneration;
  const synth = getSpeechSynthesis();

  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
    setSpeakingState(true);
    sequenceTimer = window.setTimeout(() => {
      if (myGen !== speechGeneration) return;
      setSpeakingState(false);
      options?.onEnd?.();
    }, Math.min(1800, Math.max(450, cleaned.length * 38)));
    return;
  }

  const utterance = new SpeechSynthesisUtterance(cleaned);
  const voice = resolveLockedVoice(synth);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = 'en-US';
  }
  utterance.rate = getEffectiveRate(options?.rateOffset ?? 0);
  utterance.pitch = NEUTRAL_PITCH;

  utterance.onstart = () => {
    if (myGen !== speechGeneration) return;
    setSpeakingState(true);
  };

  const finish = () => {
    if (myGen !== speechGeneration) return;
    setSpeakingState(false);
    options?.onEnd?.();
  };

  utterance.onend = finish;
  utterance.onerror = finish;

  setSpeakingState(true);
  try {
    synth.speak(utterance);
  } catch {
    finish();
  }
}

export function speakSequence(
  parts: string[],
  gapMs = 420,
  onPartStart?: (index: number, part: string) => void,
  onComplete?: () => void
): void {
  const cleanedParts = parts.map((p) => p.trim()).filter(Boolean);
  if (cleanedParts.length === 0) {
    onComplete?.();
    return;
  }

  stopSpeaking();
  const myGen = speechGeneration;
  const synth = getSpeechSynthesis();

  const runIndex = (index: number) => {
    if (myGen !== speechGeneration) return;
    if (index >= cleanedParts.length) {
      setSpeakingState(false);
      onComplete?.();
      return;
    }

    const part = cleanedParts[index];
    onPartStart?.(index, part);
    setSpeakingState(true);

    const scheduleNext = () => {
      if (myGen !== speechGeneration) return;
      if (index + 1 >= cleanedParts.length) {
        setSpeakingState(false);
        onComplete?.();
        return;
      }
      sequenceTimer = window.setTimeout(() => {
        runIndex(index + 1);
      }, gapMs);
    };

    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
      sequenceTimer = window.setTimeout(
        scheduleNext,
        Math.min(1200, Math.max(360, part.length * 65))
      );
      return;
    }

    const utterance = new SpeechSynthesisUtterance(part);
    const voice = resolveLockedVoice(synth);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'en-US';
    }
    utterance.rate = getEffectiveRate(-0.04);
    utterance.pitch = NEUTRAL_PITCH;

    utterance.onend = scheduleNext;
    utterance.onerror = scheduleNext;

    try {
      synth.speak(utterance);
    } catch {
      scheduleNext();
    }
  };

  runIndex(0);
}
