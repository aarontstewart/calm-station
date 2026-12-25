import { useId } from 'react';
import { playTap } from '../../lib/calmAudio';
import { setTooLoudPace, speak } from '../../lib/voice';
import type { AccentKey, FeelingId } from '../../types/app';
import { CheckCircleIcon, FeelingFaceIcon } from '../icons';
import { ACCENT_STYLES, cn } from './accentStyles';
import { SpeakerPill } from './SpeakerPill';
import { DIALOG_LIGHT_DISMISS_ATTRS, useModalDialog } from './useModalDialog';

export interface FeelingSheetProps {
  open: boolean;
  currentFeeling: FeelingId | null;
  onSelect: (feeling: FeelingId) => void;
  onClose: () => void;
}

interface FeelingOption {
  id: FeelingId;
  label: string;
  accent: AccentKey;
  spoken: string;
}

const FEELING_OPTIONS: FeelingOption[] = [
  {
    id: 'too-loud',
    label: 'Too Loud',
    accent: 'audio',
    spoken: "Too loud. Let's make things quieter and slower.",
  },
  {
    id: 'tired',
    label: 'Tired',
    accent: 'buddy',
    spoken: 'Tired. It is okay to rest quietly.',
  },
  {
    id: 'mad',
    label: 'Mad',
    accent: 'play',
    spoken: 'Mad. You are safe here. We can take a quiet break.',
  },
  {
    id: 'okay',
    label: 'Okay',
    accent: 'calm',
    spoken: 'Feeling okay. Ready whenever you are.',
  },
];

export function FeelingSheet({
  open,
  currentFeeling,
  onSelect,
  onClose,
}: FeelingSheetProps) {
  const titleId = useId();
  const dialogRef = useModalDialog(open, onClose);

  const handleChoose = (option: FeelingOption) => {
    playTap();
    setTooLoudPace(option.id === 'too-loud');
    speak(option.spoken);
    onSelect(option.id);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="w-[min(92vw,34rem)] p-0 overflow-y-auto"
      {...DIALOG_LIGHT_DISMISS_ATTRS}
    >
      <div className="p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <h1
            id={titleId}
            className="font-display font-bold text-2xl sm:text-3xl text-ink"
          >
            How do you feel?
          </h1>

          <button
            type="button"
            onClick={() => {
              playTap();
              onClose();
            }}
            aria-label="Close feeling check"
            className="min-h-[56px] min-w-[56px] px-4 rounded-2xl border border-hairline border-b-4 border-b-lip-card bg-elevated text-ink font-medium cursor-pointer calm-press"
          >
            Done
          </button>
        </div>

        <div className="flex items-center">
          <SpeakerPill
            text="How do you feel right now? Tap Too Loud, Tired, Mad, or Okay."
            label="Read aloud"
            accent="audio"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {FEELING_OPTIONS.map((option) => {
            const isSelected = currentFeeling === option.id;
            const accentSet = ACCENT_STYLES[option.accent];

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleChoose(option)}
                style={
                  isSelected
                    ? { backgroundColor: accentSet.tintVar }
                    : undefined
                }
                className={cn(
                  'relative min-h-[124px] sm:min-h-[140px] rounded-3xl border border-b-4 bg-elevated px-4 py-4',
                  'flex flex-col items-center justify-center gap-2.5 select-none cursor-pointer calm-press calm-transition',
                  isSelected
                    ? cn(accentSet.strongBorder, accentSet.lip)
                    : cn(accentSet.surfaceBorder, accentSet.lip)
                )}
              >
                {isSelected ? (
                  <span
                    className={cn('absolute top-3 right-3', accentSet.text)}
                    aria-hidden="true"
                  >
                    <CheckCircleIcon size={22} />
                  </span>
                ) : null}

                <FeelingFaceIcon feeling={option.id} size={56} />
                <span className="font-sans font-semibold text-lg sm:text-xl text-ink">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}
