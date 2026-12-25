import { useCallback, useEffect, useRef, useState } from 'react';
import { CalmButton, CalmCard, SpeakerPill } from '../../components/ui';
import { CheckCircleIcon, PatternItemIcon } from '../../components/icons';
import { playGentleHint, playSuccess } from '../../lib/calmAudio';
import { speak, stopSpeaking } from '../../lib/voice';

type PatternPictureId = 'car' | 'tree' | 'star' | 'moon' | 'boat' | 'cloud';

type PatternEntry =
  | { kind: 'picture'; value: PatternPictureId; spoken: string }
  | { kind: 'letter'; value: string; spoken: string }
  | { kind: 'number'; value: string; spoken: string }
  | { kind: 'blank' };

type ChoiceEntry = Exclude<PatternEntry, { kind: 'blank' }>;

interface PatternPuzzle {
  id: string;
  sequence: PatternEntry[];
  answerKey: string;
  choices: [ChoiceEntry, ChoiceEntry, ChoiceEntry];
  promptSpeech: string;
  solvedSpeech: string;
}

const pic = (value: PatternPictureId): ChoiceEntry => ({
  kind: 'picture',
  value,
  spoken: value,
});

const ltr = (value: string): ChoiceEntry => ({
  kind: 'letter',
  value,
  spoken: value,
});

const num = (value: string): ChoiceEntry => ({
  kind: 'number',
  value,
  spoken: value,
});

const BLANK: PatternEntry = { kind: 'blank' };

const PATTERN_PUZZLES: PatternPuzzle[] = [
  {
    id: 'pic-car-tree',
    sequence: [pic('car'), pic('tree'), pic('car'), pic('tree'), BLANK],
    answerKey: 'car',
    choices: [pic('car'), pic('tree'), pic('boat')],
    promptSpeech: 'Car, tree, car, tree. What comes next?',
    solvedSpeech: 'Car! Car, tree, car, tree, car.',
  },
  {
    id: 'ltr-a-b',
    sequence: [ltr('A'), ltr('B'), ltr('A'), BLANK],
    answerKey: 'B',
    choices: [ltr('A'), ltr('B'), ltr('C')],
    promptSpeech: 'A, B, A. What comes next?',
    solvedSpeech: 'B! A, B, A, B.',
  },
  {
    id: 'num-2-4-6-8',
    sequence: [num('2'), num('4'), BLANK, num('8')],
    answerKey: '6',
    choices: [num('5'), num('6'), num('7')],
    promptSpeech: '2, 4, hmm, 8. What fits in the spot?',
    solvedSpeech: '6! 2, 4, 6, 8.',
  },
  {
    id: 'pic-star-moon',
    sequence: [pic('star'), pic('moon'), pic('star'), pic('moon'), BLANK],
    answerKey: 'star',
    choices: [pic('moon'), pic('star'), pic('cloud')],
    promptSpeech: 'Star, moon, star, moon. What comes next?',
    solvedSpeech: 'Star! Star, moon, star, moon, star.',
  },
  {
    id: 'num-1-2-1-2',
    sequence: [num('1'), num('2'), num('1'), BLANK],
    answerKey: '2',
    choices: [num('1'), num('3'), num('2')],
    promptSpeech: '1, 2, 1. What comes next?',
    solvedSpeech: '2! 1, 2, 1, 2.',
  },
  {
    id: 'pic-boat-cloud-cloud',
    sequence: [
      pic('boat'),
      pic('cloud'),
      pic('cloud'),
      pic('boat'),
      pic('cloud'),
      BLANK,
    ],
    answerKey: 'cloud',
    choices: [pic('boat'), pic('cloud'), pic('tree')],
    promptSpeech: 'Boat, cloud, cloud, boat, cloud. What comes next?',
    solvedSpeech: 'Cloud! Boat, cloud, cloud, boat, cloud, cloud.',
  },
  {
    id: 'ltr-m-n',
    sequence: [ltr('M'), ltr('N'), ltr('M'), BLANK],
    answerKey: 'N',
    choices: [ltr('N'), ltr('M'), ltr('P')],
    promptSpeech: 'M, N, M. What comes next?',
    solvedSpeech: 'N! M, N, M, N.',
  },
  {
    id: 'num-5-10-15-20',
    sequence: [num('5'), num('10'), num('15'), BLANK],
    answerKey: '20',
    choices: [num('18'), num('20'), num('25')],
    promptSpeech: '5, 10, 15. What comes next?',
    solvedSpeech: '20! 5, 10, 15, 20.',
  },
  {
    id: 'pic-tree-tree-star',
    sequence: [
      pic('tree'),
      pic('tree'),
      pic('star'),
      pic('tree'),
      pic('tree'),
      BLANK,
    ],
    answerKey: 'star',
    choices: [pic('tree'), pic('moon'), pic('star')],
    promptSpeech: 'Tree, tree, star, tree, tree. What comes next?',
    solvedSpeech: 'Star! Tree, tree, star, tree, tree, star.',
  },
  {
    id: 'ltr-c-c-d',
    sequence: [ltr('C'), ltr('C'), ltr('D'), ltr('C'), ltr('C'), BLANK],
    answerKey: 'D',
    choices: [ltr('C'), ltr('D'), ltr('E')],
    promptSpeech: 'C, C, D, C, C. What comes next?',
    solvedSpeech: 'D! C, C, D, C, C, D.',
  },
  {
    id: 'num-1-2-3-4',
    sequence: [num('1'), num('2'), num('3'), BLANK],
    answerKey: '4',
    choices: [num('4'), num('5'), num('2')],
    promptSpeech: '1, 2, 3. What comes next?',
    solvedSpeech: '4! 1, 2, 3, 4.',
  },
  {
    id: 'pic-moon-boat',
    sequence: [pic('moon'), pic('boat'), pic('moon'), pic('boat'), BLANK],
    answerKey: 'moon',
    choices: [pic('cloud'), pic('moon'), pic('car')],
    promptSpeech: 'Moon, boat, moon, boat. What comes next?',
    solvedSpeech: 'Moon! Moon, boat, moon, boat, moon.',
  },
  {
    id: 'ltr-s-t-s-t',
    sequence: [ltr('S'), ltr('T'), ltr('S'), ltr('T'), BLANK],
    answerKey: 'S',
    choices: [ltr('T'), ltr('R'), ltr('S')],
    promptSpeech: 'S, T, S, T. What comes next?',
    solvedSpeech: 'S! S, T, S, T, S.',
  },
];

function renderChoiceVisual(entry: ChoiceEntry, iconSize: number) {
  if (entry.kind === 'picture') {
    return <PatternItemIcon item={entry.value} size={iconSize} />;
  }
  return (
    <span className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums text-ink">
      {entry.value}
    </span>
  );
}

export function PatternDetectiveGame() {
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [fadedKeys, setFadedKeys] = useState<string[]>([]);
  const [hintedKey, setHintedKey] = useState<string | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const puzzle = PATTERN_PUZZLES[puzzleIndex];
  const answerChoice =
    puzzle.choices.find((c) => c.value === puzzle.answerKey) ??
    puzzle.choices[0];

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

  const handleChoice = useCallback(
    (choice: ChoiceEntry) => {
      if (solved) return;
      clearHintTimer();

      if (choice.value === puzzle.answerKey) {
        setSolved(true);
        setHintedKey(null);
        playSuccess();
        speak(puzzle.solvedSpeech);
        return;
      }

      playGentleHint();
      setHintedKey(choice.value);
      setFadedKeys((prev) =>
        prev.includes(choice.value) ? prev : [...prev, choice.value]
      );
      speak(`Close. Let's hear it again. ${puzzle.promptSpeech}`);
      hintTimerRef.current = window.setTimeout(() => {
        setHintedKey((curr) => (curr === choice.value ? null : curr));
      }, 1500);
    },
    [clearHintTimer, puzzle, solved]
  );

  const handleNext = useCallback(() => {
    clearHintTimer();
    const nextIdx = (puzzleIndex + 1) % PATTERN_PUZZLES.length;
    const nextPuzzle = PATTERN_PUZZLES[nextIdx];
    setPuzzleIndex(nextIdx);
    setSolved(false);
    setFadedKeys([]);
    setHintedKey(null);
    speak(nextPuzzle.promptSpeech);
  }, [clearHintTimer, puzzleIndex]);

  const isLongTray = puzzle.sequence.length >= 6;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 px-2 py-2 calm-fade-in">
      <div className="flex w-full items-center justify-center">
        <SpeakerPill
          text={solved ? puzzle.solvedSpeech : puzzle.promptSpeech}
          label={solved ? 'Pattern Done' : 'Hear Pattern'}
          accent={solved ? 'calm' : 'play'}
          size="lg"
        />
      </div>

      {/* Horizontal Visual Pattern Tray */}
      <CalmCard
        accent={solved ? 'calm' : 'play'}
        elevated
        tactile
        padding="md"
        className="w-full"
      >
        <div
          className={`flex w-full flex-nowrap items-center justify-center ${
            isLongTray ? 'gap-1.5 sm:gap-3' : 'gap-2 sm:gap-4'
          }`}
          role="list"
          aria-label="Pattern tray"
        >
          {puzzle.sequence.map((entry, idx) => {
            const isBlank = entry.kind === 'blank';
            const slotDimensions = isLongTray
              ? 'flex-1 aspect-square max-w-[78px] sm:max-w-[88px]'
              : 'flex-1 aspect-square max-w-[84px] sm:max-w-[96px]';

            if (isBlank) {
              return (
                <div
                  key={`${puzzle.id}-slot-${idx}`}
                  role="listitem"
                  aria-label={solved ? answerChoice.spoken : 'Missing item'}
                  className={`flex items-center justify-center rounded-2xl border-2 border-b-4 p-1 calm-transition ${slotDimensions} ${
                    solved
                      ? 'bg-[var(--surface-calm)] border-accent-calm border-b-lip-calm'
                      : 'border-dashed bg-[var(--surface-hint)] border-accent-hint border-b-lip-hint'
                  }`}
                >
                  {solved ? (
                    <div className="calm-fade-in">
                      {renderChoiceVisual(answerChoice, isLongTray ? 32 : 40)}
                    </div>
                  ) : (
                    <span className="font-display text-2xl sm:text-4xl font-extrabold text-accent-hint">
                      ?
                    </span>
                  )}
                </div>
              );
            }

            return (
              <div
                key={`${puzzle.id}-slot-${idx}`}
                role="listitem"
                aria-label={entry.spoken}
                className={`flex items-center justify-center rounded-2xl border border-b-4 border-hairline border-b-lip-card bg-card p-1 calm-transition ${slotDimensions}`}
              >
                {renderChoiceVisual(entry, isLongTray ? 32 : 40)}
              </div>
            );
          })}
        </div>
      </CalmCard>

      {/* 3 Oversized Tactile Answer Buttons */}
      <div
        className="grid w-full grid-cols-3 gap-3 sm:gap-5"
        role="group"
        aria-label="Pattern choices"
      >
        {puzzle.choices.map((choice) => {
          const isMatched = solved && choice.value === puzzle.answerKey;
          const isFaded =
            (!solved && fadedKeys.includes(choice.value)) ||
            (solved && choice.value !== puzzle.answerKey);
          const isHinted = hintedKey === choice.value;

          let tone =
            'bg-card border-hairline border-b-lip-card hover:bg-elevated';
          if (isMatched) {
            tone =
              'bg-[var(--surface-calm)] border-accent-calm border-b-lip-calm';
          } else if (isHinted) {
            tone =
              'bg-[var(--surface-hint)] border-accent-hint border-b-lip-hint';
          }

          return (
            <button
              key={`${puzzle.id}-choice-${choice.value}`}
              type="button"
              onClick={() => handleChoice(choice)}
              disabled={solved && choice.value !== puzzle.answerKey}
              aria-label={choice.spoken}
              className={`flex min-h-[96px] sm:min-h-[116px] md:min-h-[128px] items-center justify-center rounded-3xl border border-b-4 p-4 calm-transition calm-press ${tone} ${
                isFaded ? 'opacity-40' : 'opacity-100'
              }`}
            >
              {renderChoiceVisual(choice, 56)}
            </button>
          );
        })}
      </div>

      {/* Calm Next Pill */}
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
