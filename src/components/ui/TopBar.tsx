import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { playTap } from '../../lib/calmAudio';
import type { AccentKey, FeelingId, LaneId } from '../../types/app';
import {
  CheckCircleIcon,
  FeelingFaceIcon,
  GearLockIcon,
  HeadphonesIcon,
  HomeArrowIcon,
} from '../icons';
import { ACCENT_STYLES, cn } from './accentStyles';

export interface TopBarProps {
  activeLane: LaneId;
  headphonesOn: boolean;
  currentFeeling: FeelingId | null;
  onGoHome: () => void;
  onToggleHeadphones: () => void;
  onOpenFeelingSheet: () => void;
  onUnlockParentTrigger: () => void;
}

const HOLD_DURATION_MS = 2000;
const RING_RADIUS = 19;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const FEELING_META: Record<FeelingId, { label: string; accent: AccentKey }> = {
  'too-loud': { label: 'Too Loud', accent: 'audio' },
  tired: { label: 'Tired', accent: 'buddy' },
  mad: { label: 'Mad', accent: 'play' },
  okay: { label: 'Okay', accent: 'calm' },
};

export function TopBar({
  activeLane,
  headphonesOn,
  currentFeeling,
  onGoHome,
  onToggleHeadphones,
  onOpenFeelingSheet,
  onUnlockParentTrigger,
}: TopBarProps) {
  const [holdProgress, setHoldProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const holdingRef = useRef(false);
  const onUnlockRef = useRef(onUnlockParentTrigger);
  onUnlockRef.current = onUnlockParentTrigger;

  const cancelHold = useCallback(() => {
    holdingRef.current = false;
    startTimeRef.current = null;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHoldProgress(0);
  }, []);

  const startHold = useCallback(() => {
    if (holdingRef.current) return;
    holdingRef.current = true;
    startTimeRef.current = performance.now();

    const step = (now: number) => {
      if (!holdingRef.current || startTimeRef.current === null) return;
      const elapsed = now - startTimeRef.current;
      const next = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(next);

      if (next >= 1) {
        cancelHold();
        playTap();
        onUnlockRef.current();
        return;
      }

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [cancelHold]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleParentPointerDown = (
    event: React.PointerEvent<HTMLButtonElement>
  ) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events without active pointerId
    }
    startHold();
  };

  const handleParentKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) {
        startHold();
      }
    }
  };

  const handleParentKeyUp = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      cancelHold();
    }
  };

  const feelingMeta = currentFeeling ? FEELING_META[currentFeeling] : null;
  const feelingAccent = feelingMeta ? ACCENT_STYLES[feelingMeta.accent] : null;

  return (
    <header className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3 pb-2 flex items-center justify-between gap-2 sm:gap-3 no-print">
      {/* Top-Left: Home pill on sub-screens, Headphones check pill on Home */}
      <div className="flex items-center min-w-0">
        {activeLane !== 'home' ? (
          <button
            type="button"
            onClick={() => {
              playTap();
              onGoHome();
            }}
            className="min-h-[72px] min-w-[72px] px-4 sm:px-5 rounded-full border border-hairline border-b-4 border-b-lip-card bg-card text-ink inline-flex items-center justify-center gap-2 font-sans font-medium text-base cursor-pointer calm-press"
          >
            <HomeArrowIcon size={22} />
            <span>Home</span>
          </button>
        ) : (
          <button
            type="button"
            aria-pressed={headphonesOn}
            onClick={() => {
              playTap();
              onToggleHeadphones();
            }}
            style={
              headphonesOn
                ? { backgroundColor: 'var(--surface-calm)' }
                : undefined
            }
            className={cn(
              'min-h-[72px] min-w-[72px] px-3.5 sm:px-5 rounded-full border border-b-4 bg-card inline-flex items-center justify-center gap-2 font-sans font-medium text-sm sm:text-base cursor-pointer calm-press calm-transition',
              headphonesOn
                ? 'border-accent-calm border-b-lip-calm text-ink'
                : 'border-hairline border-b-lip-card text-muted'
            )}
          >
            <HeadphonesIcon
              size={22}
              className={cn('shrink-0', headphonesOn ? 'text-accent-calm' : 'text-muted')}
            />
            <span>Headphones</span>
            {headphonesOn ? (
              <CheckCircleIcon
                size={20}
                className="text-accent-calm shrink-0"
              />
            ) : null}
          </button>
        )}
      </div>

      {/* Top-Right: Feeling Check button + discreet 2-second hold Parent Lock gear */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            playTap();
            onOpenFeelingSheet();
          }}
          aria-label={
            feelingMeta
              ? `Feeling check: ${feelingMeta.label}`
              : 'Feeling check'
          }
          style={
            feelingAccent
              ? { backgroundColor: feelingAccent.tintVar }
              : undefined
          }
          className={cn(
            'min-h-[72px] min-w-[72px] px-3.5 sm:px-4 rounded-full border border-b-4 bg-card inline-flex items-center justify-center gap-2 font-sans font-medium text-sm sm:text-base text-ink cursor-pointer calm-press calm-transition',
            feelingAccent
              ? cn(feelingAccent.surfaceBorder, feelingAccent.lip)
              : 'border-hairline border-b-lip-card'
          )}
        >
          <FeelingFaceIcon feeling={currentFeeling ?? 'okay'} size={32} />
          <span className="hidden sm:inline">
            {feelingMeta ? feelingMeta.label : 'Feeling'}
          </span>
        </button>

        {/* Discreet low-contrast Parent Lock requiring 2s continuous hold */}
        <button
          type="button"
          onPointerDown={handleParentPointerDown}
          onPointerUp={cancelHold}
          onPointerCancel={cancelHold}
          onLostPointerCapture={cancelHold}
          onKeyDown={handleParentKeyDown}
          onKeyUp={handleParentKeyUp}
          onBlur={cancelHold}
          onContextMenu={(event) => event.preventDefault()}
          aria-label="Parent Zone — press and hold for 2 seconds to unlock"
          title="Hold 2 seconds for Parent Zone"
          className="relative w-11 h-11 rounded-full border border-hairline/70 bg-card/70 text-muted/75 inline-flex items-center justify-center select-none touch-none cursor-pointer calm-transition shrink-0"
        >
          {/* Calm circular progress ring filling over 2 seconds */}
          <svg
            width="44"
            height="44"
            viewBox="0 0 44 44"
            fill="none"
            aria-hidden="true"
            className="absolute inset-0 -rotate-90 pointer-events-none"
          >
            <circle
              cx="22"
              cy="22"
              r={RING_RADIUS}
              stroke="var(--accent-audio)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - holdProgress)}
              opacity={holdProgress > 0 ? 0.95 : 0}
            />
          </svg>

          <GearLockIcon
            size={19}
            className={holdProgress > 0 ? 'text-accent-audio' : 'text-muted/80'}
          />
        </button>
      </div>
    </header>
  );
}
