import type { AccentKey } from '../../types/app';

export interface AccentStyleSet {
  solidBg: string;
  solidBorder: string;
  surfaceBorder: string;
  strongBorder: string;
  lip: string;
  text: string;
  barFill: string;
  tintVar: string;
}

export const ACCENT_STYLES: Record<AccentKey, AccentStyleSet> = {
  audio: {
    solidBg: 'bg-accent-audio',
    solidBorder: 'border-accent-audio',
    surfaceBorder: 'border-accent-audio/45',
    strongBorder: 'border-accent-audio',
    lip: 'border-b-lip-audio',
    text: 'text-accent-audio',
    barFill: 'bg-accent-audio',
    tintVar: 'var(--surface-audio)',
  },
  video: {
    solidBg: 'bg-accent-video',
    solidBorder: 'border-accent-video',
    surfaceBorder: 'border-accent-video/45',
    strongBorder: 'border-accent-video',
    lip: 'border-b-lip-video',
    text: 'text-accent-video',
    barFill: 'bg-accent-video',
    tintVar: 'var(--surface-video)',
  },
  buddy: {
    solidBg: 'bg-accent-buddy',
    solidBorder: 'border-accent-buddy',
    surfaceBorder: 'border-accent-buddy/45',
    strongBorder: 'border-accent-buddy',
    lip: 'border-b-lip-buddy',
    text: 'text-accent-buddy',
    barFill: 'bg-accent-buddy',
    tintVar: 'var(--surface-buddy)',
  },
  play: {
    solidBg: 'bg-accent-play',
    solidBorder: 'border-accent-play',
    surfaceBorder: 'border-accent-play/45',
    strongBorder: 'border-accent-play',
    lip: 'border-b-lip-play',
    text: 'text-accent-play',
    barFill: 'bg-accent-play',
    tintVar: 'var(--surface-play)',
  },
  calm: {
    solidBg: 'bg-accent-calm',
    solidBorder: 'border-accent-calm',
    surfaceBorder: 'border-accent-calm/45',
    strongBorder: 'border-accent-calm',
    lip: 'border-b-lip-calm',
    text: 'text-accent-calm',
    barFill: 'bg-accent-calm',
    tintVar: 'var(--surface-calm)',
  },
  hint: {
    solidBg: 'bg-accent-hint',
    solidBorder: 'border-accent-hint',
    surfaceBorder: 'border-accent-hint/50',
    strongBorder: 'border-accent-hint',
    lip: 'border-b-lip-hint',
    text: 'text-accent-hint',
    barFill: 'bg-accent-hint',
    tintVar: 'var(--surface-hint)',
  },
};

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
