import type { NeuralVoiceName } from '../types/app';
import { getVolumeCeiling } from './calmAudio';
import {
  buildTtsCacheKey,
  getCachedTtsBlob,
  saveCachedTtsBlob,
} from './ttsCache';

const DEFAULT_VOICE_RATE = 0.92;
const NATURAL_PITCH = 1.0;
const TOO_LOUD_SLOWDOWN = 0.06;
const SENTENCE_BREATH_PAUSE_MS = 220;

export interface NeuralVoiceOption {
  id: NeuralVoiceName;
  label: string;
  tone: string;
}

export const NEURAL_VOICE_OPTIONS: NeuralVoiceOption[] = [
  { id: 'Sulafat', label: 'Sulafat', tone: 'Warm & soothing (Default)' },
  { id: 'Vindemiatrix', label: 'Vindemiatrix', tone: 'Gentle & unhurried' },
  { id: 'Achernar', label: 'Achernar', tone: 'Soft & quiet' },
  { id: 'Callirrhoe', label: 'Callirrhoe', tone: 'Easy-going & calm' },
  { id: 'Algieba', label: 'Algieba', tone: 'Smooth & steady' },
  { id: 'Enceladus', label: 'Enceladus', tone: 'Soft & breathy' },
];

export interface RankedBrowserVoice {
  name: string;
  lang: string;
  badge: 'Neural' | 'Enhanced' | 'Standard';
  score: number;
  voice: SpeechSynthesisVoice;
}

export interface VoiceEngineStatus {
  neuralAvailable: boolean;
  neuralChecked: boolean;
  activeNeuralVoice: NeuralVoiceName;
  activeBrowserVoiceName: string | null;
  activeBrowserVoiceBadge: 'Neural' | 'Enhanced' | 'Standard' | null;
}

type SpeakingListener = (speaking: boolean) => void;
type VoiceStatusListener = (status: VoiceEngineStatus) => void;

let baseVoiceRate = DEFAULT_VOICE_RATE;
let tooLoudPace = false;
let activeNeuralVoice: NeuralVoiceName = 'Sulafat';
let preferredBrowserVoiceName = '';
let cachedAutoVoice: SpeechSynthesisVoice | null = null;
let cachedAutoVoiceScore = -Infinity;

let neuralAvailable = false;
let neuralChecked = false;
let neuralCheckPromise: Promise<boolean> | null = null;

let speakingNow = false;
let speechGeneration = 0;
let sequenceTimer: number | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeFetchController: AbortController | null = null;

const speakingListeners = new Set<SpeakingListener>();
const statusListeners = new Set<VoiceStatusListener>();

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

function notifyStatusListeners(): void {
  const snapshot = getVoiceEngineStatus();
  for (const cb of statusListeners) {
    try {
      cb(snapshot);
    } catch {
      // Keep notifying remaining listeners
    }
  }
}

// ---------------------------------------------------------------------------
// Smart Natural Browser Voice Scorer
// ---------------------------------------------------------------------------

const NOVELTY_OR_ROBOTIC_PATTERNS = [
  'espeak',
  'festival',
  'mbrola',
  'zarvox',
  'trinoids',
  'whisper',
  'albert',
  'bad news',
  'bahh',
  'bells',
  'boing',
  'bubbles',
  'cellos',
  'fred',
  'good news',
  'jester',
  'junior',
  'kathy',
  'organ',
  'ralph',
  'superstar',
  'wobble',
  'eddy',
  'flo',
  'grandma',
  'grandpa',
  'reed',
  'rocko',
  'sandy',
  'shelley',
  'compact',
];

const TOP_NEURAL_PATTERNS = [
  'microsoft ava online',
  'microsoft aria online',
  'microsoft emma online',
  'microsoft jenny online',
  'microsoft sonia online',
  'microsoft libby online',
  'microsoft andrew online',
  'ava (premium)',
  'zoe (premium)',
  'serena (premium)',
  'allison (premium)',
  'samantha (premium)',
  'matilda',
  'siri',
  'online (natural)',
  'natural',
  'neural',
  'wavenet',
  'studio',
];

const ENHANCED_PATTERNS = [
  '(enhanced)',
  'google uk english female',
  'google us english',
  'google uk english male',
  'premium',
  'nicky',
];

const WARM_MODERN_PATTERNS = [
  'ava',
  'zoe',
  'allison',
  'serena',
  'martha',
  'karen',
  'moira',
  'tessa',
  'aria',
  'jenny',
  'emma',
  'sonia',
  'daniel',
  'arthur',
  'oliver',
];

function scoreBrowserVoice(voice: SpeechSynthesisVoice): {
  score: number;
  badge: 'Neural' | 'Enhanced' | 'Standard';
} {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();

  let score = 0;
  let badge: 'Neural' | 'Enhanced' | 'Standard' = 'Standard';

  if (lang.startsWith('en-us')) score += 20;
  else if (lang.startsWith('en-gb') || lang.startsWith('en-au') || lang.startsWith('en-ca') || lang.startsWith('en-ie')) score += 16;
  else if (lang.startsWith('en')) score += 10;
  else score -= 80;

  if (NOVELTY_OR_ROBOTIC_PATTERNS.some((p) => name.includes(p))) {
    return { score: score - 160, badge: 'Standard' };
  }

  if (TOP_NEURAL_PATTERNS.some((p) => name.includes(p))) {
    score += 135;
    badge = 'Neural';
  } else if (ENHANCED_PATTERNS.some((p) => name.includes(p))) {
    score += 105;
    badge = 'Enhanced';
  }

  if (WARM_MODERN_PATTERNS.some((p) => name.includes(p))) {
    score += 35;
  }

  // Legacy compact Samantha sounds robotic unless Enhanced/Premium
  if (
    name.includes('samantha') &&
    !name.includes('enhanced') &&
    !name.includes('premium')
  ) {
    score -= 20;
  }

  // Cloud/remote voices on Chrome/Edge are typically much more lifelike than local OS fallbacks
  if (!voice.localService && lang.startsWith('en')) {
    score += 18;
    if (badge === 'Standard') badge = 'Enhanced';
  }

  return { score, badge };
}

export function listRankedBrowserVoices(): RankedBrowserVoice[] {
  const synth = getSpeechSynthesis();
  if (!synth) return [];

  const voices = synth.getVoices();
  if (!voices || voices.length === 0) return [];

  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = english.length > 0 ? english : voices;

  return pool
    .map((voice) => {
      const { score, badge } = scoreBrowserVoice(voice);
      return {
        name: voice.name,
        lang: voice.lang,
        badge,
        score,
        voice,
      };
    })
    .filter((entry) => entry.score > -100)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

function resolveBestBrowserVoice(): RankedBrowserVoice | null {
  const ranked = listRankedBrowserVoices();
  if (ranked.length === 0) return null;

  if (preferredBrowserVoiceName) {
    const manual = ranked.find(
      (entry) => entry.name === preferredBrowserVoiceName
    );
    if (manual) return manual;
  }

  const best = ranked[0];
  // Upgrade automatically if voiceschanged loaded a higher-quality voice
  if (!cachedAutoVoice || best.score > cachedAutoVoiceScore) {
    cachedAutoVoice = best.voice;
    cachedAutoVoiceScore = best.score;
  } else {
    const stillPresent = ranked.find((r) => r.voice === cachedAutoVoice);
    if (stillPresent) return stillPresent;
    cachedAutoVoice = best.voice;
    cachedAutoVoiceScore = best.score;
  }

  return ranked.find((r) => r.voice === cachedAutoVoice) ?? best;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const synth = window.speechSynthesis;
  resolveBestBrowserVoice();
  if (typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', () => {
      resolveBestBrowserVoice();
      notifyStatusListeners();
    });
  }
}

// ---------------------------------------------------------------------------
// Neural TTS Availability Check (/api/tts)
// ---------------------------------------------------------------------------

export async function checkNeuralVoiceAvailability(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return false;
  }
  if (neuralChecked) return neuralAvailable;
  if (neuralCheckPromise) return neuralCheckPromise;

  neuralCheckPromise = (async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return false;
      }
      const res = await fetch('/api/tts', {
        method: 'GET',
        cache: 'no-store',
        signal: AbortSignal.timeout(3500),
      });
      if (!res.ok) {
        neuralAvailable = false;
        neuralChecked = true;
        notifyStatusListeners();
        return false;
      }
      const data = (await res.json()) as { available?: boolean };
      neuralAvailable = Boolean(data?.available);
      neuralChecked = true;
      notifyStatusListeners();
      return neuralAvailable;
    } catch {
      neuralAvailable = false;
      neuralChecked = true;
      notifyStatusListeners();
      return false;
    } finally {
      neuralCheckPromise = null;
    }
  })();

  return neuralCheckPromise;
}

if (typeof window !== 'undefined') {
  void checkNeuralVoiceAvailability();
}

// ---------------------------------------------------------------------------
// Settings & Status API
// ---------------------------------------------------------------------------

function getEffectiveRate(rateOffset = 0): number {
  const slowed = tooLoudPace ? baseVoiceRate - TOO_LOUD_SLOWDOWN : baseVoiceRate;
  return clamp(slowed + rateOffset, 0.72, 1.08);
}

function clearSequenceTimer(): void {
  if (sequenceTimer !== null) {
    window.clearTimeout(sequenceTimer);
    sequenceTimer = null;
  }
}

function stopActiveAudioElement(): void {
  if (activeFetchController) {
    try {
      activeFetchController.abort();
    } catch {
      // Ignore abort errors
    }
    activeFetchController = null;
  }
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.removeAttribute('src');
      activeAudioEl.load();
    } catch {
      // Ignore cleanup errors
    }
    activeAudioEl = null;
  }
  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {
      // Ignore revoke errors
    }
    activeObjectUrl = null;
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

export function setNeuralVoice(voice: NeuralVoiceName): void {
  activeNeuralVoice = voice;
  notifyStatusListeners();
}

export function getNeuralVoice(): NeuralVoiceName {
  return activeNeuralVoice;
}

export function setPreferredBrowserVoice(name: string): void {
  preferredBrowserVoiceName = name.trim();
  notifyStatusListeners();
}

export function getPreferredBrowserVoice(): string {
  return preferredBrowserVoiceName;
}

export function getVoiceEngineStatus(): VoiceEngineStatus {
  const synth = getSpeechSynthesis();
  const resolved = synth ? resolveBestBrowserVoice() : null;
  return {
    neuralAvailable,
    neuralChecked,
    activeNeuralVoice,
    activeBrowserVoiceName: resolved?.name ?? null,
    activeBrowserVoiceBadge: resolved?.badge ?? null,
  };
}

export function subscribeVoiceStatus(cb: VoiceStatusListener): () => void {
  statusListeners.add(cb);
  return () => {
    statusListeners.delete(cb);
  };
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
  stopActiveAudioElement();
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

// ---------------------------------------------------------------------------
// Playback Helpers (Neural WAV + Natural Multi-Sentence Browser Speech)
// ---------------------------------------------------------------------------

function playAudioBlob(
  blob: Blob,
  myGen: number,
  rateOffset: number,
  onEnd?: () => void
): Promise<boolean> {
  return new Promise((resolve) => {
    if (myGen !== speechGeneration) {
      resolve(true);
      return;
    }

    try {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.volume = clamp(getVolumeCeiling(), 0.15, 1.0);
      // Keep neural voice close to 1.0x for natural warmth, nudged gently by parent slider
      const relativeRate = clamp(
        getEffectiveRate(rateOffset) / DEFAULT_VOICE_RATE,
        0.84,
        1.12
      );
      audio.playbackRate = relativeRate;
      const pitchedAudio = audio as HTMLAudioElement & {
        preservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
      };
      if ('preservesPitch' in pitchedAudio) {
        pitchedAudio.preservesPitch = true;
      }
      if ('webkitPreservesPitch' in pitchedAudio) {
        pitchedAudio.webkitPreservesPitch = true;
      }

      activeAudioEl = audio;
      activeObjectUrl = url;

      const finish = (ok: boolean) => {
        if (activeAudioEl === audio) {
          stopActiveAudioElement();
        } else {
          try {
            URL.revokeObjectURL(url);
          } catch {
            // Ignore
          }
        }
        if (myGen === speechGeneration) {
          setSpeakingState(false);
          if (ok) onEnd?.();
        }
        resolve(ok);
      };

      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);

      setSpeakingState(true);
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => finish(false));
      }
    } catch {
      resolve(false);
    }
  });
}

function splitCalmSentences(text: string): string[] {
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [text];
}

function speakWithBrowserVoice(
  cleaned: string,
  myGen: number,
  options?: SpeakOptions
): void {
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

  const sentences = splitCalmSentences(cleaned);
  const resolved = resolveBestBrowserVoice();
  const effectiveRate = getEffectiveRate(options?.rateOffset ?? 0);

  const speakSentenceAt = (idx: number) => {
    if (myGen !== speechGeneration) return;
    if (idx >= sentences.length) {
      setSpeakingState(false);
      options?.onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(sentences[idx]);
    if (resolved) {
      utterance.voice = resolved.voice;
      utterance.lang = resolved.lang;
    } else {
      utterance.lang = 'en-US';
    }
    utterance.rate = effectiveRate;
    utterance.pitch = NATURAL_PITCH;
    utterance.volume = clamp(getVolumeCeiling(), 0.25, 1.0);

    utterance.onstart = () => {
      if (myGen !== speechGeneration) return;
      setSpeakingState(true);
    };

    const next = () => {
      if (myGen !== speechGeneration) return;
      if (idx + 1 >= sentences.length) {
        setSpeakingState(false);
        options?.onEnd?.();
        return;
      }
      sequenceTimer = window.setTimeout(() => {
        speakSentenceAt(idx + 1);
      }, SENTENCE_BREATH_PAUSE_MS);
    };

    utterance.onend = next;
    utterance.onerror = next;

    setSpeakingState(true);
    try {
      synth.speak(utterance);
    } catch {
      next();
    }
  };

  speakSentenceAt(0);
}

async function speakWithNeuralOrFallback(
  cleaned: string,
  myGen: number,
  options?: SpeakOptions
): Promise<void> {
  const cacheKey = buildTtsCacheKey(activeNeuralVoice, tooLoudPace, cleaned);

  // 1. Check offline IndexedDB/memory cache first (0ms replay even when offline!)
  const cachedBlob = await getCachedTtsBlob(cacheKey);
  if (myGen !== speechGeneration) return;
  if (cachedBlob) {
    const played = await playAudioBlob(
      cachedBlob,
      myGen,
      options?.rateOffset ?? 0,
      options?.onEnd
    );
    if (played || myGen !== speechGeneration) return;
  }

  // 2. If neural TTS endpoint is available and online, synthesize warm WAV
  const available = neuralChecked
    ? neuralAvailable
    : await checkNeuralVoiceAvailability();
  if (myGen !== speechGeneration) return;

  if (
    available &&
    (typeof navigator === 'undefined' || navigator.onLine !== false)
  ) {
    const controller = new AbortController();
    activeFetchController = controller;
    setSpeakingState(true);

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleaned,
          voice: activeNeuralVoice,
          tooLoud: tooLoudPace,
        }),
        signal: controller.signal,
      });

      if (activeFetchController === controller) {
        activeFetchController = null;
      }
      if (myGen !== speechGeneration) return;

      if (response.ok) {
        const contentType = response.headers.get('content-type') || '';
        if (contentType.startsWith('audio/')) {
          const blob = await response.blob();
          if (myGen !== speechGeneration) return;
          void saveCachedTtsBlob(cacheKey, blob);
          const played = await playAudioBlob(
            blob,
            myGen,
            options?.rateOffset ?? 0,
            options?.onEnd
          );
          if (played || myGen !== speechGeneration) return;
        }
      } else if (response.status === 503) {
        neuralAvailable = false;
        neuralChecked = true;
        notifyStatusListeners();
      }
    } catch {
      if (activeFetchController === controller) {
        activeFetchController = null;
      }
      if (myGen !== speechGeneration) return;
    }
  }

  // 3. Seamless natural-ranked browser speech fallback
  if (myGen !== speechGeneration) return;
  speakWithBrowserVoice(cleaned, myGen, options);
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

  // Fast path: if we already checked and neural isn't active AND nothing cached, still check cache asynchronously
  // so previously synthesized clips replay offline, falling back cleanly within a few ms.
  void speakWithNeuralOrFallback(cleaned, myGen, options);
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
    const resolved = resolveBestBrowserVoice();
    if (resolved) {
      utterance.voice = resolved.voice;
      utterance.lang = resolved.lang;
    } else {
      utterance.lang = 'en-US';
    }
    utterance.rate = getEffectiveRate(-0.04);
    utterance.pitch = NATURAL_PITCH;
    utterance.volume = clamp(getVolumeCeiling(), 0.25, 1.0);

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
