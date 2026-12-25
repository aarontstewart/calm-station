import type { AccentKey } from '../../types/app';
import { ACCENT_STYLES, cn } from './accentStyles';

export interface VisualTimerBarProps {
  progress: number;
  variant?: 'bar' | 'dots';
  dotCount?: number;
  accent?: AccentKey;
  label?: string;
  className?: string;
}

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function VisualTimerBar({
  progress,
  variant = 'bar',
  dotCount = 5,
  accent = 'calm',
  label,
  className,
}: VisualTimerBarProps) {
  const clamped = clamp01(progress);
  const percent = Math.round(clamped * 100);
  const accentSet = ACCENT_STYLES[accent];
  const safeDotCount = Math.max(2, Math.min(12, Math.round(dotCount)));

  return (
    <div className={cn('w-full flex flex-col gap-2', className)}>
      {label ? (
        <span className="text-sm font-medium text-muted tracking-wide">
          {label}
        </span>
      ) : null}

      {variant === 'dots' ? (
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={label ?? 'Quiet visual timer'}
          className="flex items-center justify-center gap-3 py-1"
        >
          {Array.from({ length: safeDotCount }, (_, index) => {
            const thresholdStart = index / safeDotCount;
            const thresholdEnd = (index + 1) / safeDotCount;
            let dotOpacity = 0.2;
            if (clamped >= thresholdEnd) {
              dotOpacity = 0.95;
            } else if (clamped > thresholdStart) {
              const frac =
                (clamped - thresholdStart) / (thresholdEnd - thresholdStart);
              dotOpacity = 0.2 + frac * 0.75;
            }

            return (
              <span
                key={index}
                aria-hidden="true"
                style={{ opacity: dotOpacity }}
                className={cn(
                  'w-4 h-4 rounded-full border border-hairline/60 calm-transition',
                  accentSet.barFill
                )}
              />
            );
          })}
        </div>
      ) : (
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={label ?? 'Quiet visual timer'}
          className="w-full h-3.5 rounded-full bg-elevated border border-hairline overflow-hidden"
        >
          <div
            style={{ width: `${clamped * 100}%` }}
            className={cn(
              'h-full rounded-full calm-transition',
              accentSet.barFill
            )}
          />
        </div>
      )}
    </div>
  );
}
