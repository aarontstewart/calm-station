import { useCallback, useEffect, useRef, useState } from 'react';
import { CalmButton, CalmCard, SpeakerPill } from '../../components/ui';
import { AgainIcon, CheckCircleIcon, WordArt } from '../../components/icons';
import { playGentleHint, playSuccess, playTap } from '../../lib/calmAudio';
import { speak, speakSequence, stopSpeaking } from '../../lib/voice';

export type CvcWordId =
  | 'dog'
  | 'cat'
  | 'sun'
  | 'bus'
  | 'cup'
  | 'hat'
  | 'bug'
  | 'pig'
  | 'van'
  | 'owl';

interface CvcRound {
  word: CvcWordId;
  letters: [string, string, string];
  phonemes: [string, string, string];
  choices: [CvcWordId, CvcWordId, CvcWordId];
}

const CVC_ROUNDS: CvcRound[] = [
  {
    word: 'dog',
    letters: ['d', 'o', 'g'],
    phonemes: ['duh', 'ah', 'guh'],
    choices: ['cat', 'dog', 'sun'],
  },
  {
    word: 'cat',
    letters: ['c', 'a', 't'],
    phonemes: ['kuh', 'aa', 'tuh'],
    choices: ['cat', 'hat', 'pig'],
  },
  {
    word: 'sun',
    letters: ['s', 'u', 'n'],
    phonemes: ['sss', 'uh', 'nnn'],
    choices: ['bus', 'owl', 'sun'],
  },
  {
    word: 'bus',
    letters: ['b', 'u', 's'],
    phonemes: ['buh', 'uh', 'sss'],
    choices: ['van', 'bus', 'cup'],
  },
  {
    word: 'cup',
    letters: ['c', 'u', 'p'],
    phonemes: ['kuh', 'uh', 'puh'],
    choices: ['cup', 'hat', 'bug'],
  },
  {
    word: 'hat',
    letters: ['h', 'a', 't'],
    phonemes: ['huh', 'aa', 'tuh'],
    choices: ['dog', 'cat', 'hat'],
  },
  {
    word: 'bug',
    letters: ['b', 'u', 'g'],
    phonemes: ['buh', 'uh', 'guh'],
    choices: ['bug', 'sun', 'van'],
  },
  {
    word: 'pig',
    letters: ['p', 'i', 'g'],
    phonemes: ['puh', 'ih', 'guh'],
    choices: ['owl', 'pig', 'cup'],
  },
  {
    word: 'van',
    letters: ['v', 'a', 'n'],
    phonemes: ['vvv', 'aa', 'nnn'],
    choices: ['bus', 'dog', 'van'],
  },
  {
    word: 'owl',
    letters: ['o', 'w', 'l'],
    phonemes: ['ow', 'wuh', 'lll'],
    choices: ['owl', 'bug', 'pig'],
  },
];

export function RobotTalkGame() {
  const [roundIndex, setRoundIndex] = useState(0);
  const [activeDot, setActiveDot] = useState<number>(-1);
  const [solved, setSolved] = useState(false);
  const [fadedChoices, setFadedChoices] = useState<CvcWordId[]>([]);
  const [hintedChoice, setHintedChoice] = useState<CvcWordId | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const round = CVC_ROUNDS[roundIndex];

  const clearHintTimer = useCallback(() => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearHintTimer();
      stopSpeaking();
    };
  }, [clearHintTimer]);

  const playPhonemes = useCallback((targetRound: CvcRound) => {
    setActiveDot(-1);
    speakSequence(
      targetRound.phonemes,
      460,
      (index) => {
        setActiveDot(index);
      },
      () => {
        setActiveDot(-1);
      }
    );
  }, []);

  const handleReplay = useCallback(() => {
    playTap();
    if (solved) {
      speak(round.word);
    } else {
      playPhonemes(round);
    }
  }, [playPhonemes, round, solved]);

  const handleLetterTap = useCallback(
    (index: number) => {
      playTap();
      if (solved) {
        speak(round.word);
        return;
      }
      setActiveDot(index);
      speak(round.phonemes[index], {
        rateOffset: -0.04,
        onEnd: () => {
          setActiveDot((curr) => (curr === index ? -1 : curr));
        },
      });
    },
    [round, solved]
  );

  const handleChoice = useCallback(
    (choice: CvcWordId) => {
      if (solved) return;
      clearHintTimer();

      if (choice === round.word) {
        setSolved(true);
        setHintedChoice(null);
        setActiveDot(-1);
        playSuccess();
        speak(round.word);
        return;
      }

      playGentleHint();
      setHintedChoice(choice);
      setFadedChoices((prev) =>
        prev.includes(choice) ? prev : [...prev, choice]
      );
      speak("Close. Let's hear it again.", {
        onEnd: () => {
          playPhonemes(round);
        },
      });
      hintTimerRef.current = window.setTimeout(() => {
        setHintedChoice((curr) => (curr === choice ? null : curr));
      }, 1500);
    },
    [clearHintTimer, playPhonemes, round, solved]
  );

  const handleNext = useCallback(() => {
    clearHintTimer();
    const nextIdx = (roundIndex + 1) % CVC_ROUNDS.length;
    const nextRound = CVC_ROUNDS[nextIdx];
    setRoundIndex(nextIdx);
    setSolved(false);
    setFadedChoices([]);
    setHintedChoice(null);
    setActiveDot(-1);
    playPhonemes(nextRound);
  }, [clearHintTimer, playPhonemes, roundIndex]);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 px-2 py-2 calm-fade-in">
      <div className="flex w-full items-center justify-center">
        <SpeakerPill
          text={solved ? round.word : 'Listen to the sounds. Pick the match.'}
          label={solved ? round.word : 'Hear Sounds'}
          accent={solved ? 'calm' : 'play'}
          active={activeDot >= 0}
          size="lg"
          onSpeak={handleReplay}
        />
      </div>

      {/* Sound Dots + Blending Letters Stage */}
      <CalmCard
        accent={solved ? 'calm' : 'play'}
        elevated
        tactile
        padding="lg"
        className="flex w-full flex-col items-center gap-5"
      >
        {/* 3 Horizontal Sound Dots */}
        <div
          className="flex items-center justify-center gap-6"
          aria-label="Three word sounds"
        >
          {round.letters.map((letter, idx) => {
            const isLit = activeDot === idx;
            const dotClass = solved
              ? 'bg-accent-calm border-accent-calm opacity-100'
              : isLit
                ? 'bg-accent-play border-accent-play opacity-100 scale-110'
                : 'bg-card border-hairline opacity-60';

            return (
              <button
                key={`${round.word}-dot-${idx}`}
                type="button"
                onClick={() => handleLetterTap(idx)}
                aria-label={`Sound ${idx + 1}: ${letter}`}
                className="flex min-h-[72px] min-w-[72px] items-center justify-center rounded-full calm-transition focus-visible:outline-none"
              >
                <span
                  className={`block h-7 w-7 rounded-full border-2 calm-transition ${dotClass}`}
                />
              </button>
            );
          })}
        </div>

        {/* Giant Nunito Letters that glide together on match */}
        <div
          className={`flex items-center justify-center rounded-3xl px-6 py-4 calm-transition ${
            solved
              ? 'gap-0.5 bg-[var(--surface-calm)] border border-accent-calm'
              : 'gap-4 sm:gap-6'
          }`}
        >
          {round.letters.map((letter, idx) => {
            const isLit = activeDot === idx;
            return (
              <button
                key={`${round.word}-letter-${idx}`}
                type="button"
                onClick={() => handleLetterTap(idx)}
                aria-label={`Letter ${letter}`}
                className={`flex items-center justify-center font-display font-extrabold lowercase tabular-nums calm-transition calm-press ${
                  solved
                    ? 'min-h-[72px] min-w-[44px] sm:min-w-[54px] text-5xl sm:text-6xl text-ink bg-transparent border-0'
                    : `min-h-[72px] min-w-[72px] md:min-h-[88px] md:min-w-[88px] rounded-2xl border border-b-4 text-4xl sm:text-5xl ${
                        isLit
                          ? 'bg-accent-play text-on-accent border-accent-play border-b-lip-play'
                          : 'bg-card text-ink border-hairline border-b-lip-card'
                      }`
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        {solved ? (
          <div className="flex items-center gap-2 text-accent-calm font-display text-xl font-bold">
            <CheckCircleIcon size={24} />
            <span className="capitalize">{round.word}</span>
          </div>
        ) : (
          <CalmButton
            accent="play"
            variant="subtle"
            size="md"
            label="Again"
            icon={<AgainIcon size={20} />}
            onClick={handleReplay}
          />
        )}
      </CalmCard>

      {/* 3 Big Tactile Picture Cards */}
      <div
        className="grid w-full grid-cols-3 gap-3 sm:gap-5"
        role="group"
        aria-label="Picture choices"
      >
        {round.choices.map((choice) => {
          const isCorrectSolved = solved && choice === round.word;
          const isFaded =
            (!solved && fadedChoices.includes(choice)) ||
            (solved && choice !== round.word);
          const isHinted = hintedChoice === choice;

          let cardTone =
            'bg-card border-hairline border-b-lip-card hover:bg-elevated';
          if (isCorrectSolved) {
            cardTone =
              'bg-[var(--surface-calm)] border-accent-calm border-b-lip-calm';
          } else if (isHinted) {
            cardTone =
              'bg-[var(--surface-hint)] border-accent-hint border-b-lip-hint';
          }

          return (
            <button
              key={choice}
              type="button"
              onClick={() => handleChoice(choice)}
              disabled={solved && choice !== round.word}
              aria-label={choice}
              className={`flex min-h-[116px] sm:min-h-[140px] md:min-h-[156px] flex-col items-center justify-center gap-2 rounded-3xl border border-b-4 p-3 sm:p-4 calm-transition calm-press ${cardTone} ${
                isFaded ? 'opacity-40' : 'opacity-100'
              }`}
            >
              <WordArt word={choice} size={76} className="shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Calm Next Pill on Match */}
      {solved && (
        <div className="flex w-full justify-center pt-1 calm-fade-in">
          <CalmButton
            accent="calm"
            variant="solid"
            size="lg"
            label="Next"
            icon={<CheckCircleIcon size={24} />}
            onClick={handleNext}
            className="min-w-[200px]"
          />
        </div>
      )}
    </div>
  );
}
