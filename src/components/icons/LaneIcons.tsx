import type { IconProps } from './types';

export function ListenIcon({ className, size = 48 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Headband arc */}
      <path
        d="M14 35V31C14 20.5 22.1 12 32 12C41.9 12 50 20.5 50 31V35"
        stroke="var(--accent-audio)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Left earcup */}
      <rect
        x="10"
        y="31"
        width="11"
        height="21"
        rx="5.5"
        fill="var(--accent-audio)"
        stroke="var(--lip-audio)"
        strokeWidth="2.5"
      />
      {/* Right earcup */}
      <rect
        x="43"
        y="31"
        width="11"
        height="21"
        rx="5.5"
        fill="var(--accent-audio)"
        stroke="var(--lip-audio)"
        strokeWidth="2.5"
      />
      {/* Soft inner soundwave arcs */}
      <path
        d="M27 36.5C28.8 38.2 30 40.5 30 43C30 45.5 28.8 47.8 27 49.5"
        stroke="var(--text-primary)"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path
        d="M37 36.5C35.2 38.2 34 40.5 34 43C34 45.5 35.2 47.8 37 49.5"
        stroke="var(--text-primary)"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.72"
      />
      <circle cx="32" cy="43" r="2.2" fill="var(--accent-calm)" />
    </svg>
  );
}

export function WatchIcon({ className, size = 48 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Soft rounded screen frame */}
      <rect
        x="8"
        y="13"
        width="48"
        height="34"
        rx="10"
        fill="var(--bg-elevated)"
        stroke="var(--accent-video)"
        strokeWidth="3.5"
      />
      {/* Gentle horizon inside screen */}
      <path
        d="M11 38C18 33 25 33 32 36.5C39 40 46 38 53 34V40C53 42.8 50.8 45 48 45H16C13.2 45 11 42.8 11 40V38Z"
        fill="var(--accent-video)"
        opacity="0.34"
      />
      {/* Soft rounded play triangle */}
      <path
        d="M28 23.5L39.5 30L28 36.5V23.5Z"
        fill="var(--accent-video)"
        stroke="var(--accent-video)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Calm stand base */}
      <path
        d="M23 53H41"
        stroke="var(--accent-video)"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BuddyIcon({ className, size = 48 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Gentle antenna / lantern stem */}
      <path
        d="M32 10V16"
        stroke="var(--accent-buddy)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="9.5" r="3.2" fill="var(--accent-video)" />
      {/* Soft rounded companion head */}
      <rect
        x="11"
        y="16"
        width="42"
        height="34"
        rx="15"
        fill="var(--accent-buddy)"
        stroke="var(--lip-buddy)"
        strokeWidth="2.5"
      />
      {/* Matte face visor */}
      <rect
        x="17"
        y="23"
        width="30"
        height="20"
        rx="9"
        fill="var(--bg-app)"
        opacity="0.88"
      />
      {/* Kind calm eyes */}
      <circle cx="26" cy="31.5" r="2.6" fill="var(--accent-video)" />
      <circle cx="38" cy="31.5" r="2.6" fill="var(--accent-video)" />
      {/* Gentle smile */}
      <path
        d="M27.5 37C29 38.8 35 38.8 36.5 37"
        stroke="var(--text-primary)"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.9"
      />
      {/* Soft shadow/collar base */}
      <path
        d="M23 54H41"
        stroke="var(--accent-buddy)"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

export function PlayIcon({ className, size = 48 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Montessori wooden stacking blocks */}
      <rect
        x="12"
        y="36"
        width="18"
        height="18"
        rx="5"
        fill="var(--accent-play)"
        stroke="var(--lip-play)"
        strokeWidth="2.5"
      />
      <rect
        x="34"
        y="36"
        width="18"
        height="18"
        rx="5"
        fill="var(--accent-video)"
        stroke="var(--lip-video)"
        strokeWidth="2.5"
      />
      {/* Top rounded arch / block */}
      <rect
        x="23"
        y="15"
        width="18"
        height="18"
        rx="6"
        fill="var(--accent-calm)"
        stroke="var(--lip-calm)"
        strokeWidth="2.5"
      />
      {/* Gentle Montessori dot & star cutouts */}
      <circle cx="21" cy="45" r="3" fill="var(--bg-app)" opacity="0.65" />
      <path
        d="M43 41.2L44.2 43.8L47 44.2L45 46.1L45.5 48.8L43 47.5L40.5 48.8L41 46.1L39 44.2L41.8 43.8L43 41.2Z"
        fill="var(--bg-app)"
        opacity="0.65"
      />
      <path
        d="M29 24H35"
        stroke="var(--bg-app)"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.65"
      />
    </svg>
  );
}
