import type React from 'react';
import type { AccentKey } from '../../types/app';
import { ACCENT_STYLES, cn } from './accentStyles';

export interface CalmCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accent?: AccentKey;
  elevated?: boolean;
  tactile?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_CLASSES: Record<NonNullable<CalmCardProps['padding']>, string> = {
  none: '',
  sm: 'p-3.5 sm:p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function CalmCard({
  accent,
  elevated = false,
  tactile = true,
  padding = 'md',
  className,
  children,
  ...rest
}: CalmCardProps) {
  const accentSet = accent ? ACCENT_STYLES[accent] : null;

  return (
    <div
      className={cn(
        'rounded-3xl border calm-transition',
        elevated ? 'bg-elevated' : 'bg-card',
        accentSet ? accentSet.surfaceBorder : 'border-hairline',
        tactile && 'border-b-4',
        tactile && (accentSet ? accentSet.lip : 'border-b-lip-card'),
        PADDING_CLASSES[padding],
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
