import type React from 'react';
import { playTap } from '../../lib/calmAudio';
import type { AccentKey } from '../../types/app';
import { ACCENT_STYLES, cn } from './accentStyles';

export interface LaneTileProps {
  label: string;
  accent: AccentKey;
  icon: React.ReactNode;
  onClick: () => void;
  dimmed?: boolean;
  badge?: React.ReactNode;
  ariaLabel?: string;
}

export function LaneTile({
  label,
  accent,
  icon,
  onClick,
  dimmed = false,
  badge,
  ariaLabel,
}: LaneTileProps) {
  const accentSet = ACCENT_STYLES[accent];

  const handleClick = () => {
    playTap();
    onClick();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel ?? label}
      className={cn(
        'relative w-full min-h-[120px] sm:min-h-[156px] lg:min-h-[176px]',
        'rounded-3xl border border-b-4 bg-card px-5 py-5 sm:px-6 sm:py-6',
        'flex flex-col items-center justify-center gap-3 sm:gap-4',
        'text-center select-none cursor-pointer calm-press calm-transition',
        accentSet.surfaceBorder,
        accentSet.lip,
        dimmed && 'opacity-50'
      )}
    >
      {badge ? (
        <span className="absolute top-3.5 right-3.5 inline-flex items-center">
          {badge}
        </span>
      ) : null}

      <span
        className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-hairline/60"
        style={{ backgroundColor: accentSet.tintVar }}
        aria-hidden="true"
      >
        {icon}
      </span>

      <span className="font-sans font-semibold text-xl sm:text-2xl tracking-wide text-ink leading-tight">
        {label}
      </span>
    </button>
  );
}
