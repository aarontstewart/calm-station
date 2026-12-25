import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalmButton, CalmCard, SpeakerPill } from '../../components/ui';
import {
  AgainIcon,
  CheckCircleIcon,
  TenFrameTokenIcon,
} from '../../components/icons';
import { playGentleHint, playSuccess, playTap } from '../../lib/calmAudio';
import { speak, stopSpeaking } from '../../lib/voice';

type FrameSize = 10 | 5;
type TokenKind = 'star' | 'car' | 'dot';
type TenFrameMode = 'fill' | 'make' | 'countdown';

const FILL_TARGETS_10 = [6, 4, 8, 3, 7, 5, 9, 2];
const FILL_TARGETS_5 = [3, 5, 2, 4, 1];

const MAKE_PREFILL_10 = [6, 7, 4, 8, 5, 3, 9, 2];
const MAKE_PREFILL_5 = [3, 2, 4, 1];

function createCells(size: FrameSize, filledCount: number): boolean[] {
  return Array.from({ length: size }, (_, idx) => idx < filledCount);
}

export function TenFrameGame() {
  const [frameSize, setFrameSize] = useState<FrameSize>(10);
  const [tokenKind, setTokenKind] = useState<TokenKind>('star');
  const [mode, setMode] = useState<TenFrameMode>('fill');
  const [roundIdx, setRoundIdx] = useState(0);

  const [cells, setCells] = useState<boolean[]>(() => createCells(10, 0));
  const [solved, setSolved] = useState(false);
  const [frameHint, setFrameHint] = useState(false);
  const [fadedNumbers, setFadedNumbers] = useState<number[]>([]);
  const [hintedNumber, setHintedNumber] = useState<number | null>(null);

  const hintTimerRef = useRef<number | null>(null);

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

  const fillTarget = useMemo(() => {
    const list = frameSize === 10 ? FILL_TARGETS_10 : FILL_TARGETS_5;
    return list[roundIdx % list.length];
  }, [frameSize, roundIdx]);

  const makePrefill = useMemo(() => {
    const list = frameSize === 10 ? MAKE_PREFILL_10 : MAKE_PREFILL_5;
    return list[roundIdx % list.length];
  }, [frameSize, roundIdx]);

  const makeEmptyTarget = frameSize - makePrefill;

  const filledCount = useMemo(
    () => cells.filter(Boolean).length,
    [cells]
  );

  const setupRound = useCallback(
    (
      nextMode: TenFrameMode,
      nextSize: FrameSize,
      nextRoundIdx: number,
      shouldSpeak: boolean
    ) => {
      clearHintTimer();
      setSolved(false);
      setFrameHint(false);
      setFadedNumbers([]);
      setHintedNumber(null);

      if (nextMode === 'fill') {
        const list = nextSize === 10 ? FILL_TARGETS_10 : FILL_TARGETS_5;
        const target = list[nextRoundIdx % list.length];
        setCells(createCells(nextSize, 0));
        if (shouldSpeak) {
          speak(`Put ${target} in the frame.`);
        }
      } else if (nextMode === 'make') {
        const list = nextSize === 10 ? MAKE_PREFILL_10 : MAKE_PREFILL_5;
        const prefill = list[nextRoundIdx % list.length];
        setCells(createCells(nextSize, prefill));
        if (shouldSpeak) {
          speak('How many empty?');
        }
      } else {
        // Countdown Remove always starts with 5 tokens
        setCells(createCells(nextSize, 5));
        if (shouldSpeak) {
          speak('Tap to count down from 5.');
        }
      }
    },
    [clearHintTimer]
  );

  const handleModeChange = useCallback(
    (nextMode: TenFrameMode) => {
      setMode(nextMode);
      setRoundIdx(0);
      setupRound(nextMode, frameSize, 0, true);
    },
    [frameSize, setupRound]
  );

  const handleFrameSizeToggle = useCallback(
    (nextSize: FrameSize) => {
      if (nextSize === frameSize) return;
      setFrameSize(nextSize);
      setRoundIdx(0);
      setupRound(mode, nextSize, 0, true);
    },
    [frameSize, mode, setupRound]
  );

  const handleTokenSelect = useCallback((nextToken: TokenKind) => {
    playTap();
    setTokenKind(nextToken);
  }, []);

  const handleCellTap = useCallback(
    (index: number) => {
      if (mode === 'make') {
        // Make 10/5 uses the numeral tiles underneath; tapping an empty cell gently nudges voice
        playTap();
        if (!solved) {
          speak('How many empty?');
        }
        return;
      }

      if (mode === 'fill') {
        if (solved) return;
        clearHintTimer();

        const nextCells = [...cells];
        nextCells[index] = !nextCells[index];
        const nextCount = nextCells.filter(Boolean).length;
        setCells(nextCells);

        if (nextCount === fillTarget) {
          setFrameHint(false);
          setSolved(true);
          playSuccess();
          speak(`${fillTarget}! Nice work.`);
        } else if (nextCount > fillTarget) {
          setFrameHint(true);
          playGentleHint();
          speak(`That is ${nextCount}. Tap one off to make ${fillTarget}.`);
          hintTimerRef.current = window.setTimeout(() => {
            setFrameHint(false);
          }, 1600);
        } else {
          setFrameHint(false);
          playTap();
          speak(String(nextCount));
        }
        return;
      }

      // Countdown Remove mode
      if (solved || !cells[index]) return;
      const beforeCount = cells.filter(Boolean).length;
      const nextCells = [...cells];
      nextCells[index] = false;
      setCells(nextCells);

      const remaining = beforeCount - 1;
      if (remaining === 0) {
        setSolved(true);
        playSuccess();
        speak('1. All done.');
      } else {
        playTap();
        speak(String(beforeCount));
      }
    },
    [cells, clearHintTimer, fillTarget, mode, solved]
  );

  const handleMakeGuess = useCallback(
    (guess: number) => {
      if (mode !== 'make' || solved) return;
      clearHintTimer();

      if (guess === makeEmptyTarget) {
        setSolved(true);
        setHintedNumber(null);
        setCells(createCells(frameSize, frameSize));
        playSuccess();
        speak(
          `${guess} empty. ${makePrefill} and ${guess} make ${frameSize}.`
        );
        return;
      }

      playGentleHint();
      setHintedNumber(guess);
      setFadedNumbers((prev) => (prev.includes(guess) ? prev : [...prev, guess]));
      speak("Close. Let's hear it again. How many empty?");
      hintTimerRef.current = window.setTimeout(() => {
        setHintedNumber((curr) => (curr === guess ? null : curr));
      }, 1500);
    },
    [clearHintTimer, frameSize, makeEmptyTarget, makePrefill, mode, solved]
  );

  const handleNext = useCallback(() => {
    const nextIdx = roundIdx + 1;
    setRoundIdx(nextIdx);
    setupRound(mode, frameSize, nextIdx, true);
  }, [frameSize, mode, roundIdx, setupRound]);

  const promptText = useMemo(() => {
    if (mode === 'fill') return `Put ${fillTarget} in the frame.`;
    if (mode === 'make') return 'How many empty?';
    return 'Tap to count down from 5.';
  }, [fillTarget, mode]);

  const promptLabel = useMemo(() => {
    if (mode === 'fill') return `Put ${fillTarget}`;
    if (mode === 'make') return `Make ${frameSize}`;
    return solved ? 'All Done' : 'Count Down';
  }, [fillTarget, frameSize, mode, solved]);

  const numberChoices = useMemo(
    () => Array.from({ length: frameSize }, (_, idx) => idx + 1),
    [frameSize]
  );

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-5 px-2 py-2 calm-fade-in">
      {/* Mode Switcher Row (1-2 word labels, big tactile pills) */}
      <div
        className="grid w-full grid-cols-3 gap-2.5 sm:gap-3"
        role="tablist"
        aria-label="Ten frame modes"
      >
        {(
          [
            { id: 'fill', label: 'Fill It' },
            { id: 'make', label: frameSize === 10 ? 'Make 10' : 'Make 5' },
            { id: 'countdown', label: 'Count Down' },
          ] as const
        ).map((item) => {
          const isSelected = mode === item.id;
          return (
            <CalmButton
              key={item.id}
              role="tab"
              aria-selected={isSelected}
              accent="play"
              variant={isSelected ? 'solid' : 'surface'}
              size="md"
              selected={isSelected}
              label={item.label}
              onClick={() => handleModeChange(item.id)}
              className="w-full"
            />
          );
        })}
      </div>

      {/* Speaker Prompt + Frame Size + Token Selector */}
      <div className="flex w-full flex-wrap items-center justify-center sm:justify-between gap-3">
        <SpeakerPill
          text={promptText}
          label={promptLabel}
          accent={solved ? 'calm' : 'play'}
          size="md"
        />

        <div className="flex flex-wrap items-center justify-center gap-2">
          {/* 5-Frame / 10-Frame Toggle */}
          <div
            className="flex items-center rounded-full border border-hairline bg-card p-1"
            role="group"
            aria-label="Frame size"
          >
            {([5, 10] as const).map((sizeOption) => {
              const active = frameSize === sizeOption;
              return (
                <button
                  key={sizeOption}
                  type="button"
                  onClick={() => handleFrameSizeToggle(sizeOption)}
                  aria-pressed={active}
                  className={`min-h-[72px] min-w-[72px] rounded-full px-3 font-display text-xl font-extrabold tabular-nums calm-transition calm-press ${
                    active
                      ? 'bg-accent-play text-on-accent'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {sizeOption}
                </button>
              );
            })}
          </div>

          {/* Token Selector Icons */}
          <div
            className="flex items-center rounded-full border border-hairline bg-card p-1"
            role="group"
            aria-label="Token shape"
          >
            {(['star', 'car', 'dot'] as const).map((kind) => {
              const active = tokenKind === kind;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => handleTokenSelect(kind)}
                  aria-label={kind}
                  aria-pressed={active}
                  className={`flex min-h-[72px] min-w-[72px] items-center justify-center rounded-full calm-transition calm-press ${
                    active
                      ? 'bg-[var(--surface-play)] border border-accent-play'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <TenFrameTokenIcon token={kind} size={30} />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Montessori Wooden Grid Frame */}
      <CalmCard
        accent={solved ? 'calm' : frameHint ? 'hint' : 'play'}
        elevated
        tactile
        padding="md"
        className="w-full"
      >
        {/* Calm Numeric Readout Header */}
        <div className="mb-3 flex items-center justify-between px-1">
          <span className="font-display text-lg font-bold text-muted">
            {mode === 'fill'
              ? 'Target'
              : mode === 'make'
                ? 'Filled'
                : 'Left'}
          </span>
          <span className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums text-ink">
            {mode === 'fill'
              ? `${filledCount} / ${fillTarget}`
              : mode === 'make'
                ? solved
                  ? `${frameSize} / ${frameSize}`
                  : `${makePrefill} + ?`
                : solved
                  ? '0'
                  : filledCount}
          </span>
        </div>

        <div
          className={`grid grid-cols-5 gap-2 sm:gap-3 rounded-2xl border-2 p-2.5 sm:p-3.5 calm-transition ${
            solved
              ? 'border-accent-calm bg-[var(--surface-calm)]'
              : frameHint
                ? 'border-accent-hint bg-[var(--surface-hint)]'
                : 'border-hairline bg-app/50'
          }`}
          role="grid"
          aria-label={`${frameSize}-frame grid`}
        >
          {cells.map((filled, idx) => {
            const isMakeEmpty = mode === 'make' && !filled && !solved;
            const isMakeCompletedFill =
              mode === 'make' && solved && idx >= makePrefill;

            let cellStyle =
              'bg-card border-hairline border-b-lip-card';
            if (isMakeEmpty) {
              cellStyle =
                'bg-[var(--surface-hint)] border-accent-hint border-b-lip-hint';
            } else if (isMakeCompletedFill || (solved && filled)) {
              cellStyle =
                'bg-[var(--surface-calm)] border-accent-calm border-b-lip-calm';
            } else if (filled) {
              cellStyle =
                'bg-[var(--surface-play)] border-accent-play border-b-lip-play';
            }

            return (
              <button
                key={`cell-${frameSize}-${idx}`}
                type="button"
                onClick={() => handleCellTap(idx)}
                aria-label={`Box ${idx + 1} ${filled ? 'filled' : 'empty'}`}
                aria-pressed={filled}
                className={`flex min-h-[72px] sm:min-h-[84px] md:min-h-[96px] items-center justify-center rounded-2xl border-2 border-b-4 calm-transition calm-press ${cellStyle}`}
              >
                {filled ? (
                  <TenFrameTokenIcon
                    token={tokenKind}
                    size={42}
                    className="calm-fade-in"
                  />
                ) : isMakeEmpty ? (
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-full bg-accent-hint/50"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </CalmCard>

      {/* Numeral Choices for Make 10 / Make 5 */}
      {mode === 'make' && !solved && (
        <div
          className="flex w-full flex-wrap items-center justify-center gap-2.5 sm:grid sm:grid-cols-5 sm:gap-3"
          role="group"
          aria-label="Number choices"
        >
          {numberChoices.map((num) => {
            const isFaded = fadedNumbers.includes(num);
            const isHinted = hintedNumber === num;
            return (
              <CalmButton
                key={`num-${num}`}
                accent="play"
                variant="surface"
                size="md"
                label={String(num)}
                hintGlow={isHinted}
                onClick={() => handleMakeGuess(num)}
                className={`sm:w-full font-display text-2xl sm:text-3xl font-extrabold tabular-nums ${
                  isFaded ? 'opacity-40' : 'opacity-100'
                }`}
              />
            );
          })}
        </div>
      )}

      {/* Calm Completion Pill */}
      {solved && (
        <div className="flex w-full justify-center pt-1 calm-fade-in">
          <CalmButton
            accent="calm"
            variant="solid"
            size="lg"
            label={mode === 'countdown' ? 'Again' : 'Next'}
            icon={
              mode === 'countdown' ? (
                <AgainIcon size={24} />
              ) : (
                <CheckCircleIcon size={24} />
              )
            }
            onClick={handleNext}
            className="min-w-[200px]"
          />
        </div>
      )}
    </div>
  );
}
