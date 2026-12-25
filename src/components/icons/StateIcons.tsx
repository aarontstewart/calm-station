import type { EnergyLevel, FeelingId } from '../../types/app';

export interface FeelingFaceIconProps {
  feeling: FeelingId;
  size?: number;
  className?: string;
}

export function FeelingFaceIcon({
  feeling,
  size = 44,
  className,
}: FeelingFaceIconProps) {
  switch (feeling) {
    case 'too-loud':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          {/* Outer gentle sound waves */}
          <path
            d="M8 26C6.5 29.5 6.5 34.5 8 38"
            stroke="var(--accent-audio)"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M56 26C57.5 29.5 57.5 34.5 56 38"
            stroke="var(--accent-audio)"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Face circle */}
          <circle
            cx="32"
            cy="32"
            r="20"
            fill="var(--surface-audio)"
            stroke="var(--accent-audio)"
            strokeWidth="3"
          />
          {/* Protective hands/muffs over ears */}
          <rect
            x="10"
            y="24"
            width="8"
            height="16"
            rx="4"
            fill="var(--accent-audio)"
          />
          <rect
            x="46"
            y="24"
            width="8"
            height="16"
            rx="4"
            fill="var(--accent-audio)"
          />
          {/* Squinted calm eyes */}
          <path
            d="M23.5 29.5L27 31.5L23.5 33.5"
            stroke="var(--text-primary)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M40.5 29.5L37 31.5L40.5 33.5"
            stroke="var(--text-primary)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Small calm 'o' mouth */}
          <circle
            cx="32"
            cy="40.5"
            r="3"
            stroke="var(--text-primary)"
            strokeWidth="2.5"
          />
        </svg>
      );

    case 'tired':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle
            cx="32"
            cy="33"
            r="20"
            fill="var(--surface-buddy)"
            stroke="var(--accent-buddy)"
            strokeWidth="3"
          />
          {/* Soft closed resting eyelids */}
          <path
            d="M21.5 31.5C23 34 26.5 34 28 31.5"
            stroke="var(--text-primary)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M36 31.5C37.5 34 41 34 42.5 31.5"
            stroke="var(--text-primary)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Gentle resting mouth */}
          <path
            d="M28.5 41.5C30.5 40.5 33.5 40.5 35.5 41.5"
            stroke="var(--text-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Tiny sleepy moon */}
          <path
            d="M50 14.5C48 15.8 45.4 14.5 45.6 12.2C45.7 11.4 46.1 10.7 46.7 10.2C44.4 10.3 42.6 12.3 42.9 14.7C43.2 17 45.4 18.6 47.8 18.2C49.2 17.9 50.3 16.9 50.8 15.6C50.6 15.1 50.3 14.3 50 14.5Z"
            fill="var(--accent-video)"
          />
        </svg>
      );

    case 'mad':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle
            cx="32"
            cy="32"
            r="20"
            fill="var(--surface-play)"
            stroke="var(--accent-play)"
            strokeWidth="3"
          />
          {/* Gentle furrowed brows (warm terracotta, never harsh red) */}
          <path
            d="M21 26L28 29"
            stroke="var(--text-primary)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M43 26L36 29"
            stroke="var(--text-primary)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Steady eyes */}
          <circle cx="25.5" cy="33" r="2.3" fill="var(--text-primary)" />
          <circle cx="38.5" cy="33" r="2.3" fill="var(--text-primary)" />
          {/* Curved frown */}
          <path
            d="M26 43C28 40.3 36 40.3 38 43"
            stroke="var(--text-primary)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'okay':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle
            cx="32"
            cy="32"
            r="20"
            fill="var(--surface-calm)"
            stroke="var(--accent-calm)"
            strokeWidth="3"
          />
          {/* Warm relaxed eyes */}
          <circle cx="25" cy="29.5" r="2.5" fill="var(--text-primary)" />
          <circle cx="39" cy="29.5" r="2.5" fill="var(--text-primary)" />
          {/* Gentle smile */}
          <path
            d="M24.5 38.5C27 42 37 42 39.5 38.5"
            stroke="var(--text-primary)"
            strokeWidth="2.7"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export interface TopicIconProps {
  topic: 'vehicles' | 'space' | 'animals' | 'custom';
  size?: number;
  className?: string;
}

export function TopicIcon({ topic, size = 40, className }: TopicIconProps) {
  switch (topic) {
    case 'vehicles':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <rect
            x="7"
            y="15"
            width="34"
            height="18"
            rx="6"
            fill="var(--accent-audio)"
            stroke="var(--lip-audio)"
            strokeWidth="2"
          />
          <rect
            x="12"
            y="19"
            width="8"
            height="6"
            rx="2"
            fill="var(--bg-app)"
            opacity="0.78"
          />
          <rect
            x="23"
            y="19"
            width="13"
            height="6"
            rx="2"
            fill="var(--bg-app)"
            opacity="0.78"
          />
          <circle
            cx="15.5"
            cy="34"
            r="4"
            fill="var(--bg-elevated)"
            stroke="var(--text-primary)"
            strokeWidth="2.2"
          />
          <circle
            cx="32.5"
            cy="34"
            r="4"
            fill="var(--bg-elevated)"
            stroke="var(--text-primary)"
            strokeWidth="2.2"
          />
        </svg>
      );

    case 'space':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle
            cx="24"
            cy="24"
            r="10.5"
            fill="var(--accent-buddy)"
            stroke="var(--lip-buddy)"
            strokeWidth="2"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="18.5"
            ry="5.5"
            transform="rotate(-22 24 24)"
            stroke="var(--accent-video)"
            strokeWidth="2.6"
          />
          <circle cx="37" cy="11" r="2.1" fill="var(--accent-video)" />
          <circle cx="11" cy="36" r="1.5" fill="var(--text-primary)" opacity="0.7" />
        </svg>
      );

    case 'animals':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          {/* Cozy bear face */}
          <circle cx="13" cy="14" r="5" fill="var(--accent-play)" />
          <circle cx="35" cy="14" r="5" fill="var(--accent-play)" />
          <circle
            cx="24"
            cy="26"
            r="14"
            fill="var(--accent-play)"
            stroke="var(--lip-play)"
            strokeWidth="2"
          />
          <ellipse cx="24" cy="30" rx="6.5" ry="5" fill="var(--accent-video)" opacity="0.8" />
          <circle cx="19" cy="23.5" r="1.9" fill="var(--bg-app)" />
          <circle cx="29" cy="23.5" r="1.9" fill="var(--bg-app)" />
          <ellipse cx="24" cy="28.5" rx="2.3" ry="1.6" fill="var(--bg-app)" />
        </svg>
      );

    case 'custom':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle
            cx="24"
            cy="24"
            r="15"
            fill="var(--surface-calm)"
            stroke="var(--accent-calm)"
            strokeWidth="2.6"
          />
          <path
            d="M24 13.5L26.8 20.2L34 21L28.5 25.8L30.2 33L24 29.2L17.8 33L19.5 25.8L14 21L21.2 20.2L24 13.5Z"
            fill="var(--accent-calm)"
          />
        </svg>
      );
  }
}

export interface EnergyIconProps {
  level: EnergyLevel;
  size?: number;
  className?: string;
}

export function EnergyIcon({ level, size = 36, className }: EnergyIconProps) {
  switch (level) {
    case 'too-loud':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <path
            d="M8 28C11.5 18 15 18 18.5 28C22 38 25.5 14 29 24C32.5 34 36 18 40 26"
            stroke="var(--accent-play)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'medium':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <path
            d="M7 24C12 18 17 18 22 24C27 30 32 30 41 22"
            stroke="var(--accent-audio)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M11 32C16 28 21 28 26 32C30 35 34 35 38 31"
            stroke="var(--accent-audio)"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.6"
          />
        </svg>
      );

    case 'calm':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <path
            d="M8 26C15 24 21 24 28 26C33 27.5 37 27 40 25.5"
            stroke="var(--accent-calm)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M13 33H35"
            stroke="var(--accent-calm)"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.65"
          />
          <circle cx="24" cy="15" r="4" fill="var(--accent-video)" opacity="0.85" />
        </svg>
      );
  }
}
