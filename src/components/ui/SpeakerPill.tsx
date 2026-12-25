import { useEffect, useState } from 'react';
import { isSpeaking, speak, subscribeSpeaking } from '../../lib/voice';
import type { AccentKey } from '../../types/app';
import { SpeakerIcon } from '../icons';
import { ACCENT_STYLES, cn } from './accentStyles';

export interface SpeakerPillProps {
  text: string;
  onSpeak?: () => void;
  label?: string;
  accent?: AccentKey;
  active?: boolean;
  size?: 'md' | 'lg';
  className?: string;
}

export function SpeakerPill({
  text,
  onSpeak,
  label = 'Listen',
  accent = 'audio',
  active,
  size = 'md',
  className,
}: SpeakerPillProps) {
  const [globalSpeaking, setGlobalSpeaking] = useState<boolean>(() =>
    isSpeaking()
  );

  useEffect(() => {
    setGlobalSpeaking(isSpeaking());
    return subscribeSpeaking(setGlobalSpeaking);
  }, []);

  const isActive = active !== undefined ? active : globalSpeaking;
  const accentSet = ACCENT_STYLES[accent];

  const handleClick = () => {
    if (onSpeak) {
      onSpeak();
    } else {
      speak(text);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label ? `${label}: ${text}` : `Speak aloud: ${text}`}
      aria-pressed={isActive}
      style={isActive ? { backgroundColor: accentSet.tintVar } : undefined}
      className={cn(
        'inline-flex items-center justify-center gap-2.5 rounded-full border border-b-4',
        'bg-card text-ink font-sans font-medium select-none cursor-pointer calm-press calm-transition',
        size === 'lg'
          ? 'min-h-[76px] min-w-[80px] px-6 py-3.5 text-lg'
          : 'min-h-[72px] min-w-[72px] px-5 py-3 text-base',
        isActive
          ? cn(accentSet.strongBorder, accentSet.lip)
          : cn('border-hairline border-b-lip-card'),
        className
      )}
    >
      <SpeakerIcon
        size={size === 'lg' ? 26 : 22}
        className={cn('shrink-0', isActive ? accentSet.text : 'text-ink')}
      />
      <span>{label}</span>
    </button>
  );
}
