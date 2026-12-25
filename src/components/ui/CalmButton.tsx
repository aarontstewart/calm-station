import type React from 'react';
import { playTap } from '../../lib/calmAudio';
import type { AccentKey } from '../../types/app';
import { ACCENT_STYLES, cn } from './accentStyles';

export interface CalmButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  accent?: AccentKey;
  variant?: 'solid' | 'surface' | 'subtle';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  selected?: boolean;
  icon?: React.ReactNode;
  label?: string;
  hintGlow?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<CalmButtonProps['size']>, string> = {
  sm: 'min-h-[48px] min-w-[48px] px-4 py-2 text-sm rounded-2xl gap-2',
  md: 'min-h-[72px] min-w-[72px] px-5 py-3 text-base rounded-3xl gap-2.5',
  lg: 'min-h-[76px] md:min-h-[84px] min-w-[72px] px-6 py-4 text-lg rounded-3xl gap-3',
  xl: 'min-h-[88px] md:min-h-[96px] min-w-[72px] px-7 py-5 text-xl rounded-3xl gap-3.5',
};

export function CalmButton({
  accent,
  variant = 'surface',
  size = 'md',
  selected,
  icon,
  label,
  hintGlow = false,
  disabled,
  className,
  style,
  type = 'button',
  onClick,
  children,
  ...rest
}: CalmButtonProps) {
  const accentSet = accent ? ACCENT_STYLES[accent] : null;
  const solidSet = accentSet ?? ACCENT_STYLES.audio;

  let variantClasses = '';
  let inlineTint: string | undefined;

  if (hintGlow) {
    variantClasses =
      'bg-card text-ink border-accent-hint border-b-4 border-b-lip-hint';
    inlineTint = 'var(--surface-hint)';
  } else if (variant === 'solid') {
    variantClasses = cn(
      solidSet.solidBg,
      solidSet.solidBorder,
      'border-b-4',
      solidSet.lip,
      'text-on-accent font-semibold'
    );
  } else if (variant === 'subtle') {
    variantClasses = cn(
      'bg-elevated/70 text-ink border-b-2',
      selected && accentSet
        ? cn(accentSet.strongBorder, accentSet.lip)
        : 'border-hairline border-b-lip-card'
    );
    if (selected && accentSet) {
      inlineTint = accentSet.tintVar;
    }
  } else {
    // 'surface' (default)
    variantClasses = cn(
      'bg-card text-ink border-b-4',
      selected
        ? accentSet
          ? cn(accentSet.strongBorder, accentSet.lip)
          : 'border-accent-audio border-b-lip-audio'
        : accentSet
          ? cn(accentSet.surfaceBorder, accentSet.lip)
          : 'border-hairline border-b-lip-card'
    );
    if (selected) {
      inlineTint = accentSet ? accentSet.tintVar : 'var(--surface-audio)';
    }
  }

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    playTap();
    onClick?.(event);
  };

  return (
    <button
      type={type}
      disabled={disabled}
      aria-pressed={selected !== undefined ? selected : undefined}
      onClick={handleClick}
      style={
        inlineTint
          ? { backgroundColor: inlineTint, ...style }
          : style
      }
      className={cn(
        'inline-flex items-center justify-center border font-sans font-medium select-none cursor-pointer calm-press',
        SIZE_CLASSES[size],
        variantClasses,
        disabled && 'opacity-45 cursor-not-allowed',
        className
      )}
      {...rest}
    >
      {icon ? <span className="shrink-0 inline-flex items-center">{icon}</span> : null}
      {label ? <span className="leading-snug">{label}</span> : null}
      {children}
    </button>
  );
}
