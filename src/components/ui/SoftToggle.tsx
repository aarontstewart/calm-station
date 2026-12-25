import { useId } from 'react';
import { playTap } from '../../lib/calmAudio';
import type { AccentKey } from '../../types/app';
import { ACCENT_STYLES, cn } from './accentStyles';

export interface SoftToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  accent?: AccentKey;
  id?: string;
}

export function SoftToggle({
  checked,
  onChange,
  label,
  description,
  accent = 'calm',
  id,
}: SoftToggleProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descId = description ? `${controlId}-desc` : undefined;
  const accentSet = ACCENT_STYLES[accent];

  const handleToggle = () => {
    playTap();
    onChange(!checked);
  };

  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div className="flex flex-col gap-0.5 min-w-0">
        <label
          htmlFor={controlId}
          className="font-sans font-medium text-base text-ink cursor-pointer select-none"
        >
          {label}
        </label>
        {description ? (
          <p id={descId} className="text-sm text-muted leading-snug">
            {description}
          </p>
        ) : null}
      </div>

      <button
        id={controlId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={descId}
        onClick={handleToggle}
        className={cn(
          'relative shrink-0 inline-flex items-center w-14 h-8 rounded-full border p-1 cursor-pointer calm-transition',
          checked
            ? cn(accentSet.solidBg, accentSet.solidBorder)
            : 'bg-elevated border-hairline'
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'block w-6 h-6 rounded-full calm-transition',
            checked
              ? 'translate-x-6 bg-on-accent'
              : 'translate-x-0 bg-muted'
          )}
        />
      </button>
    </div>
  );
}
