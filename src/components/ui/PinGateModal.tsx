import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { playGentleHint, playSuccess, playTap } from '../../lib/calmAudio';
import { cn } from './accentStyles';
import { DIALOG_CLOSE_REQUEST_ATTRS, useModalDialog } from './useModalDialog';

export interface PinGateModalProps {
  open: boolean;
  expectedPin: string;
  onSuccess: () => void;
  onClose: () => void;
}

const PIN_LENGTH = 4;
const KEYPAD_ROWS: ReadonlyArray<ReadonlyArray<string>> = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['clear', '0', 'back'],
];

export function PinGateModal({
  open,
  expectedPin,
  onSuccess,
  onClose,
}: PinGateModalProps) {
  const titleId = useId();
  const dialogRef = useModalDialog(open, onClose, false);
  const [entered, setEntered] = useState('');
  const [showTryAgain, setShowTryAgain] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Reset PIN entry cleanly whenever dialog opens or closes
  useEffect(() => {
    if (!open) {
      clearPendingTimer();
      setEntered('');
      setShowTryAgain(false);
    }
    return clearPendingTimer;
  }, [open, clearPendingTimer]);

  const submitDigit = useCallback(
    (digit: string) => {
      clearPendingTimer();
      setShowTryAgain(false);
      setEntered((prev) => {
        if (prev.length >= PIN_LENGTH) return prev;
        const next = prev + digit;

        if (next.length === PIN_LENGTH) {
          if (next === expectedPin) {
            playSuccess();
            timerRef.current = window.setTimeout(() => {
              timerRef.current = null;
              setEntered('');
              setShowTryAgain(false);
              onSuccess();
            }, 90);
          } else {
            playGentleHint();
            setShowTryAgain(true);
            timerRef.current = window.setTimeout(() => {
              timerRef.current = null;
              setEntered('');
            }, 360);
          }
        } else {
          playTap();
        }
        return next;
      });
    },
    [clearPendingTimer, expectedPin, onSuccess]
  );

  const handleClear = useCallback(() => {
    clearPendingTimer();
    playTap();
    setEntered('');
    setShowTryAgain(false);
  }, [clearPendingTimer]);

  const handleBack = useCallback(() => {
    clearPendingTimer();
    playTap();
    setShowTryAgain(false);
    setEntered((prev) => prev.slice(0, -1));
  }, [clearPendingTimer]);

  // Allow keyboard digit entry while open
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key >= '0' && event.key <= '9') {
        event.preventDefault();
        submitDigit(event.key);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        handleBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, submitDigit, handleBack]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="w-[min(92vw,24rem)] p-0 overflow-y-auto"
      {...DIALOG_CLOSE_REQUEST_ATTRS}
    >
      <div className="p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1
              id={titleId}
              className="font-display font-bold text-2xl text-ink"
            >
              Parent Zone
            </h1>
            <p className="text-sm text-muted mt-0.5">Enter 4-digit PIN</p>
          </div>

          <button
            type="button"
            onClick={() => {
              playTap();
              onClose();
            }}
            aria-label="Close PIN entry"
            className="min-h-[48px] min-w-[48px] px-3.5 rounded-2xl border border-hairline border-b-4 border-b-lip-card bg-elevated text-ink text-sm font-medium cursor-pointer calm-press"
          >
            Close
          </button>
        </div>

        {/* 4-dot PIN indicator */}
        <div className="flex flex-col items-center gap-2.5">
          <div
            className="flex items-center justify-center gap-4 py-2"
            aria-label={`${entered.length} of ${PIN_LENGTH} digits entered`}
          >
            {Array.from({ length: PIN_LENGTH }, (_, index) => {
              const filled = index < entered.length;
              return (
                <span
                  key={index}
                  aria-hidden="true"
                  className={cn(
                    'w-5 h-5 rounded-full border-2 calm-transition',
                    showTryAgain
                      ? 'border-accent-hint bg-accent-hint/35'
                      : filled
                        ? 'border-accent-audio bg-accent-audio'
                        : 'border-hairline bg-elevated'
                  )}
                />
              );
            })}
          </div>

          {/* Reserved height status slot — gentle amber #BFA270, zero shaking or red */}
          <div
            aria-live="polite"
            className="min-h-[28px] flex items-center justify-center"
          >
            {showTryAgain ? (
              <span
                className="px-3 py-0.5 rounded-full border border-accent-hint text-accent-hint text-sm font-medium"
                style={{ backgroundColor: 'var(--surface-hint)' }}
              >
                Try again
              </span>
            ) : null}
          </div>
        </div>

        {/* Tactile 0-9 + Clear / Back keypad */}
        <div className="grid grid-cols-3 gap-3">
          {KEYPAD_ROWS.flat().map((key) => {
            if (key === 'clear') {
              return (
                <button
                  key={key}
                  type="button"
                  onClick={handleClear}
                  className="min-h-[64px] rounded-2xl border border-hairline border-b-4 border-b-lip-card bg-elevated text-muted font-sans font-medium text-base cursor-pointer calm-press"
                >
                  Clear
                </button>
              );
            }
            if (key === 'back') {
              return (
                <button
                  key={key}
                  type="button"
                  onClick={handleBack}
                  aria-label="Delete last digit"
                  className="min-h-[64px] rounded-2xl border border-hairline border-b-4 border-b-lip-card bg-elevated text-muted font-sans font-medium text-base cursor-pointer calm-press"
                >
                  Back
                </button>
              );
            }
            return (
              <button
                key={key}
                type="button"
                onClick={() => submitDigit(key)}
                className="min-h-[64px] rounded-2xl border border-hairline border-b-4 border-b-lip-card bg-elevated text-ink font-display font-bold text-2xl tabular-nums cursor-pointer calm-press"
              >
                {key}
              </button>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}
