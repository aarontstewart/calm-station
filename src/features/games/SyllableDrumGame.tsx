import { useCallback, useEffect, useRef, useState } from 'react';
import { CalmButton, CalmCard, SpeakerPill } from '../../components/ui';
import {
  AgainIcon,
  CheckCircleIcon,
  DrumIcon,
  NewSparkIcon,
  SyllableWordArt,
} from '../../components/icons';
import { playDrumBeat, playGentleHint, playSuccess, playTap } from '../../lib/calmAudio';
import { speak, speakSequence, stopSpeaking } from '../../lib/voice';

export type SyllableWordId =
  | 'elephant'
  | 'rocket'
  | 'excavator'
  | 'turtle'
  | 'astronaut'
  | 'dinosaur'
  | 'firetruck'
  | 'helicopter';

interface SyllableWordItem {
  word: SyllableWordId;
  label: string;
  syllables: string[];
  spokenParts: string[];
  beats: number;
}

const SYLLABLE_WORDS: SyllableWordItem[] = [
  {
    word: 'elephant',
    label: 'Elephant',
    syllables: ['el', 'e', 'phant'],
    spokenParts: ['el', 'eh', 'fant'],
    beats: 3,
  },
  {
    word: 'rocket',
    label: 'Rocket',
    syllables: ['rock', 'et'],
    spokenParts: ['rock', 'et'],
    beats: 2,
  },
  {
    word: 'excavator',
    label: 'Excavator',
    syllables: ['ex', 'ca', 'va', 'tor'],
    spokenParts: ['ex', 'ka', 'vay', 'tor'],
    beats: 4,
  },
  {
    word: 'turtle',
    label: 'Turtle',
    syllables: ['tur', 'tle'],
    spokenParts: ['tur', 'tull'],
    beats: 2,
  },
  {
    word: 'astronaut',
    label: 'Astronaut',
    syllables: ['as', 'tro', 'naut'],
    spokenParts: ['as', 'tro', 'not'],
    beats: 3,
  },
  {
    word: 'dinosaur',
    label: 'Dinosaur',
    syllables: ['di', 'no', 'saur'],
    spokenParts: ['die', 'no', 'sore'],
    beats: 3,
  },
  {
    word: 'firetruck',
    label: 'Firetruck',
    syllables: ['fire', 'truck'],
    spokenParts: ['fire', 'truck'],
    beats: 2,
  },
  {
    word: 'helicopter',
    label: 'Helicopter',
    syllables: ['he', 'li', 'cop', 'ter'],
    spokenParts: ['heh', 'li', 'cop', 'ter'],
    beats: 4,
  },
];

const BEAT_WORDS: Record<number, string> = {
  2: 'Two',
  3: 'Three',
  4: 'Four',
};

export function SyllableDrumGame() {
  const [wordIndex, setWordIndex] = useState(0);
  const [tapCount, setTapCount] = useState(0);
  const [solved, setSolved] = useState(false);
  const [hintFlash, setHintFlash] = useState(false);
  const [activeSpokenDot, setActiveSpokenDot] = useState(-1);

  const settleTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const current = SYLLABLE_WORDS[wordIndex];

  const clearTimers = useCallback(() => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      stopSpeaking();
    };
  }, [clearTimers]);

  const speakWordSyllables = useCallback((item: SyllableWordItem) => {
    setActiveSpokenDot(-1);
    speakSequence(
      item.spokenParts,
      380,
      (idx) => setActiveSpokenDot(idx),
      () => setActiveSpokenDot(-1)
    );
  }, []);

  const handleHearWord = useCallback(() => {
    playTap();
    speak(current.label, {
      onEnd: () => {
        speakWordSyllables(current);
      },
    });
  }, [current, speakWordSyllables]);

  const celebrateMatch = useCallback((item: SyllableWordItem) => {
    setSolved(true);
    setHintFlash(false);
    playSuccess();
    const beatCountWord = BEAT_WORDS[item.beats] ?? String(item.beats);
    const spokenCelebration = `${item.spokenParts.join('... ')}! ${beatCountWord} beats!`;
    speak(spokenCelebration);
  }, []);

  const handleDrumTap = useCallback(() => {
    if (solved) {
      playDrumBeat(0);
      speakWordSyllables(current);
      return;
    }

    clearTimers();
    const nextCount = tapCount + 1;

    if (nextCount > current.beats) {
      // Extra tap: gentle amber hint + reset + calm replay
      playGentleHint();
      setHintFlash(true);
      setTapCount(0);
      speak("Close. Let's hear it again.", {
        onEnd: () => {
          speakWordSyllables(current);
        },
      });
      hintTimerRef.current = window.setTimeout(() => {
        setHintFlash(false);
      }, 1400);
      return;
    }

    setHintFlash(false);
    setTapCount(nextCount);
    playDrumBeat(nextCount - 1);

    if (nextCount === current.beats) {
      // Short calm settle window so an accidental extra tap triggers gentle reset,
      // while stopping cleanly on the right beat celebrates smoothly.
      settleTimerRef.current = window.setTimeout(() => {
        celebrateMatch(current);
      }, 620);
    }
  }, [
    celebrateMatch,
    clearTimers,
    current,
    solved,
    speakWordSyllables,
    tapCount,
  ]);

  const handleResetCurrent = useCallback(() => {
    clearTimers();
    setTapCount(0);
    setSolved(false);
    setHintFlash(false);
    setActiveSpokenDot(-1);
    speakWordSyllables(current);
  }, [clearTimers, current, speakWordSyllables]);

  const handleNext = useCallback(() => {
    clearTimers();
    const nextIdx = (wordIndex + 1) % SYLLABLE_WORDS.length;
    const nextItem = SYLLABLE_WORDS[nextIdx];
    setWordIndex(nextIdx);
    setTapCount(0);
    setSolved(false);
    setHintFlash(false);
    setActiveSpokenDot(-1);
    speak(`Tap the drum for ${nextItem.label}.`);
  }, [clearTimers, wordIndex]);

  const drumStyle = solved
    ? 'bg-accent-calm border-accent-calm border-b-lip-calm text-on-accent'
    : hintFlash
      ? 'bg-accent-hint border-accent-hint border-b-lip-hint text-on-accent'
      : 'bg-accent-play border-accent-play border-b-lip-play text-on-accent';

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 px-2 py-2 calm-fade-in">
      <div className="flex w-full items-center justify-center">
        <SpeakerPill
          text={`Tap the drum for ${current.label}.`}
          label={current.label}
          accent={solved ? 'calm' : 'play'}
          active={activeSpokenDot >= 0}
          size="lg"
          onSpeak={handleHearWord}
        />
      </div>

      {/* Topic Art & Wooden Syllable Dots */}
      <CalmCard
        accent={solved ? 'calm' : hintFlash ? 'hint' : 'play'}
        elevated
        tactile
        padding="md"
        className="flex w-full flex-col items-center gap-4"
      >
        <div className="flex items-center justify-center gap-4">
          <SyllableWordArt word={current.word} size={88} className="shrink-0" />
          <div className="flex flex-col items-start">
            <span className="font-display text-3xl sm:text-4xl font-extrabold text-ink">
              {current.label}
            </span>
            {solved && (
              <span className="mt-1 font-display text-lg font-bold text-accent-calm tabular-nums">
                {current.syllables.join(' · ')} ({current.beats})
              </span>
            )}
          </div>
        </div>

        {/* Syllable Dot Row (2-4 wooden dots) */}
        <div
          className="flex items-center justify-center gap-4 py-1"
          aria-label={`${tapCount} of ${current.beats} beats`}
        >
          {current.syllables.map((syl, idx) => {
            const isLit = idx < tapCount || activeSpokenDot === idx;
            let dotClasses = 'bg-card border-hairline opacity-65';
            if (solved) {
              dotClasses = 'bg-accent-calm border-accent-calm opacity-100';
            } else if (hintFlash) {
              dotClasses = 'bg-accent-hint border-accent-hint opacity-95';
            } else if (isLit) {
              dotClasses = 'bg-accent-play border-accent-play opacity-100 scale-105';
            }

            return (
              <div
                key={`${current.word}-syl-${idx}`}
                className="flex flex-col items-center gap-1.5"
              >
                <span
                  className={`block h-8 w-8 sm:h-10 sm:w-10 rounded-full border-2 calm-transition ${dotClasses}`}
                />
                {solved && (
                  <span className="font-display text-sm font-bold text-muted">
                    {syl}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </CalmCard>

      {/* Large Wooden-Style Centered Tactile Drum Pad */}
      <div className="flex flex-col items-center justify-center py-1">
        <button
          type="button"
          onClick={handleDrumTap}
          aria-label={`Tap drum for ${current.label}`}
          className={`relative flex min-h-[168px] min-w-[168px] sm:min-h-[192px] sm:min-w-[192px] flex-col items-center justify-center gap-1.5 rounded-full border-2 border-b-[6px] calm-transition calm-press ${drumStyle}`}
        >
          {/* Inner matte wooden drumhead ring */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-full border-2 border-on-accent/20"
          />
          <DrumIcon size={48} className="relative z-10" />
          <span className="relative z-10 font-display text-2xl sm:text-3xl font-extrabold tabular-nums">
            {solved ? current.beats : tapCount > 0 ? tapCount : 'Tap'}
          </span>
        </button>
      </div>

      {/* Bottom Controls */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        {solved ? (
          <>
            <CalmButton
              accent="play"
              variant="surface"
              size="md"
              label="Again"
              icon={<AgainIcon size={22} />}
              onClick={handleResetCurrent}
            />
            <CalmButton
              accent="calm"
              variant="solid"
              size="lg"
              label="Next"
              icon={<CheckCircleIcon size={24} />}
              onClick={handleNext}
              className="min-w-[180px]"
            />
          </>
        ) : (
          <CalmButton
            accent="play"
            variant="subtle"
            size="md"
            label="New Word"
            icon={<NewSparkIcon size={20} />}
            onClick={handleNext}
          />
        )}
      </div>
    </div>
  );
}
