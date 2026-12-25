import type { IconProps } from './types';

export function HomeArrowIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M15 6L9 12L15 18"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 12H19"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeadphonesIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4.5 13V12C4.5 7.86 7.86 4.5 12 4.5C16.14 4.5 19.5 7.86 19.5 12V13"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect
        x="3.5"
        y="12.5"
        width="4"
        height="7"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="16.5"
        y="12.5"
        width="4"
        height="7"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

export function SpeakerIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4.5 9.5H8L13 5.5V18.5L8 14.5H4.5C3.95 14.5 3.5 14.05 3.5 13.5V10.5C3.5 9.95 3.95 9.5 4.5 9.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 9.2C17.6 10.1 18.2 11 18.2 12C18.2 13 17.6 13.9 16.5 14.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M19.2 6.8C20.8 8.2 21.5 10 21.5 12C21.5 14 20.8 15.8 19.2 17.2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.72"
      />
    </svg>
  );
}

export function GearLockIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="12"
        cy="12"
        r="7.2"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeDasharray="3.2 2.4"
      />
      <rect
        x="8.8"
        y="11.2"
        width="6.4"
        height="5"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M10.2 11.2V9.8C10.2 8.8 11 8 12 8C13 8 13.8 8.8 13.8 9.8V11.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CheckCircleIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="12"
        cy="12"
        r="8.5"
        stroke="currentColor"
        strokeWidth="2.1"
      />
      <path
        d="M8.5 12.2L10.9 14.6L15.8 9.6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MicIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="9"
        y="3.5"
        width="6"
        height="10.5"
        rx="3"
        stroke="currentColor"
        strokeWidth="2.1"
      />
      <path
        d="M6 11.5C6 14.8 8.7 17.5 12 17.5C15.3 17.5 18 14.8 18 11.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M12 17.5V20.5M9 20.5H15"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DrumIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <ellipse
        cx="12"
        cy="9"
        rx="8"
        ry="3.2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M4 9V16.5C4 18.3 7.6 19.7 12 19.7C16.4 19.7 20 18.3 20 16.5V9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M7.5 11.8L10 17.8L12 12.2L14 17.8L16.5 11.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.8"
      />
      <path
        d="M14.5 4.2L18.5 7.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HintLanternIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M9.5 6C9.5 4.5 10.6 3.5 12 3.5C13.4 3.5 14.5 4.5 14.5 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M7.5 7.5H16.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect
        x="7"
        y="7.5"
        width="10"
        height="11"
        rx="3.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M12 10.5C12.9 11.8 13.5 12.7 13.5 13.7C13.5 14.6 12.8 15.3 12 15.3C11.2 15.3 10.5 14.6 10.5 13.7C10.5 12.7 11.1 11.8 12 10.5Z"
        fill="var(--accent-hint)"
      />
      <path
        d="M8.5 20.5H15.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function VolumeIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5 10H8.5L13 6.2V17.8L8.5 14H5C4.45 14 4 13.55 4 13V11C4 10.45 4.45 10 5 10Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 9.5C17.8 10.7 17.8 13.3 16.5 14.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PlayCircleIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.1" />
      <path
        d="M10.2 8.7L15.6 12L10.2 15.3V8.7Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PauseCircleIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.1" />
      <path
        d="M9.8 8.8V15.2M14.2 8.8V15.2"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MoreIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 8.5V15.5M8.5 12H15.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SimplerIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Calm gentle leaf */}
      <path
        d="M19 5C12.5 5 7 9 6 16.5C13.5 16 18.5 12 19 5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M5.5 18.5C8 15.5 11.5 12.5 15.5 9.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AgainIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M6.5 11.5C6.8 8 9.7 5.5 13.2 5.8C16.7 6.1 19.2 9.1 18.9 12.6C18.6 16.1 15.5 18.7 12 18.4C9.8 18.2 7.9 16.9 7 15"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M4.8 9.2L6.4 12.2L9.4 10.6"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function NewSparkIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M11 4.5L12.7 9.3L17.5 11L12.7 12.7L11 17.5L9.3 12.7L4.5 11L9.3 9.3L11 4.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M18 15.5L18.7 17.3L20.5 18L18.7 18.7L18 20.5L17.3 18.7L15.5 18L17.3 17.3L18 15.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function WrapUpIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Calm sunset over quiet hills */}
      <path
        d="M4 16.5H20"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M7.5 16.5C7.5 13.8 9.5 11.8 12 11.8C14.5 11.8 16.5 13.8 16.5 16.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12 7.5V9M6.5 10L7.7 11M17.5 10L16.3 11"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M7 19.5H17"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.65"
      />
    </svg>
  );
}

export function BreakMoonIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M17.5 14.8C16.4 15.3 15.2 15.5 13.9 15.3C10.6 14.8 8.3 11.8 8.8 8.5C9 7.2 9.5 6 10.3 5.1C6.8 5.7 4.4 8.9 4.9 12.6C5.4 16.3 8.8 19 12.6 18.8C15 18.7 17 17.3 18.1 15.4C18 15.1 17.8 14.7 17.5 14.8Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="16.5" cy="7.5" r="1.2" fill="currentColor" />
      <circle cx="19.5" cy="10.5" r="0.9" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

export function FactsBookIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 7C10.2 5.8 7.5 5.3 4.5 5.8V17.8C7.5 17.3 10.2 17.8 12 19C13.8 17.8 16.5 17.3 19.5 17.8V5.8C16.5 5.3 13.8 5.8 12 7Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12 7V19"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M7.2 10H9.5M7.2 13H9.5M14.5 10H16.8M14.5 13H16.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

export function StoryBookIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 10.5C10.3 9.4 7.5 9 4.5 9.5V19C7.5 18.5 10.3 19 12 20C13.7 19 16.5 18.5 19.5 19V9.5C16.5 9 13.7 9.4 12 10.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12 10.5V20"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M12 4L12.8 5.9L14.7 6.7L12.8 7.5L12 9.4L11.2 7.5L9.3 6.7L11.2 5.9L12 4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function TellMeWaveIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5 6.5C5 5.4 5.9 4.5 7 4.5H17C18.1 4.5 19 5.4 19 6.5V14.5C19 15.6 18.1 16.5 17 16.5H10.5L6.5 19.5V16.5H7C5.9 16.5 5 15.6 5 14.5V6.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9 10.5V10.51M12 8.5V12.5M15 9.5V11.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SoundBlendIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="8" cy="12" r="4.5" stroke="currentColor" strokeWidth="2" />
      <circle
        cx="16"
        cy="12"
        r="4.5"
        stroke="currentColor"
        strokeWidth="2"
        opacity="0.82"
      />
      <path
        d="M10.5 12H13.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TenFrameIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="3"
        y="6.5"
        width="18"
        height="11"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M3 12H21M6.6 6.5V17.5M10.2 6.5V17.5M13.8 6.5V17.5M17.4 6.5V17.5"
        stroke="currentColor"
        strokeWidth="1.4"
        opacity="0.7"
      />
      <circle cx="4.8" cy="9.25" r="1.15" fill="currentColor" />
      <circle cx="8.4" cy="9.25" r="1.15" fill="currentColor" />
      <circle cx="12" cy="9.25" r="1.15" fill="currentColor" />
      <circle cx="4.8" cy="14.75" r="1.15" fill="currentColor" />
    </svg>
  );
}

export function PatternIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="6" cy="12" r="2.7" stroke="currentColor" strokeWidth="2" />
      <rect
        x="10.2"
        y="9.3"
        width="5.2"
        height="5.4"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="19" cy="12" r="2.7" fill="currentColor" opacity="0.8" />
    </svg>
  );
}

export function PlusIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 5.5V18.5M5.5 12H18.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TrashIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5 7H19M9.5 7V5.2C9.5 4.5 10 4 10.7 4H13.3C14 4 14.5 4.5 14.5 5.2V7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M7 7L7.9 18.2C8 19.2 8.8 20 9.8 20H14.2C15.2 20 16 19.2 16.1 18.2L17 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M10.2 11V16M13.8 11V16"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PrintIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M7 8.5V4.5H17V8.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="4.5"
        y="8.5"
        width="15"
        height="7.5"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M7.5 14H16.5V19.5H7.5V14Z"
        fill="var(--bg-card)"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function UploadIcon({ className, size = 24 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 15V5.5M12 5.5L8.2 9.3M12 5.5L15.8 9.3"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 15.5V17.5C5 18.6 5.9 19.5 7 19.5H17C18.1 19.5 19 18.6 19 17.5V15.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
