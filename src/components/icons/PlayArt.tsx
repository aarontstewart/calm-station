export type WordArtKey =
  | 'dog'
  | 'cat'
  | 'sun'
  | 'bus'
  | 'cup'
  | 'hat'
  | 'bug'
  | 'pig'
  | 'van'
  | 'owl';

export interface WordArtProps {
  word: WordArtKey;
  size?: number;
  className?: string;
}

export function WordArt({ word, size = 80, className }: WordArtProps) {
  switch (word) {
    case 'dog':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <ellipse cx="20" cy="40" rx="9" ry="16" transform="rotate(14 20 40)" fill="#A78B5B" />
          <ellipse cx="60" cy="40" rx="9" ry="16" transform="rotate(-14 60 40)" fill="#A78B5B" />
          <circle cx="40" cy="40" r="20" fill="#C9AC7A" />
          <ellipse cx="40" cy="47" rx="10" ry="8" fill="#EAE6DF" opacity="0.88" />
          <circle cx="32" cy="36" r="2.8" fill="#262F38" />
          <circle cx="48" cy="36" r="2.8" fill="#262F38" />
          <ellipse cx="40" cy="44" rx="4.2" ry="3" fill="#262F38" />
          <path d="M35.5 50.5C37.5 52.5 42.5 52.5 44.5 50.5" stroke="#262F38" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'cat':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <path d="M22 32L20 15L35 24Z" fill="#8D86A8" stroke="#716B8A" strokeWidth="2" strokeLinejoin="round" />
          <path d="M58 32L60 15L45 24Z" fill="#8D86A8" stroke="#716B8A" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="40" cy="43" r="20" fill="#8D86A8" />
          <circle cx="32.5" cy="40" r="2.7" fill="#1C2229" />
          <circle cx="47.5" cy="40" r="2.7" fill="#1C2229" />
          <path d="M37.5 46H42.5L40 49L37.5 46Z" fill="#C9AC7A" />
          <path d="M16 44H25M16 49H25M55 44H64M55 49H64" stroke="#EAE6DF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'sun':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <path d="M40 10V17M40 63V70M10 40H17M63 40H70M18.8 18.8L23.8 23.8M56.2 56.2L61.2 61.2M61.2 18.8L56.2 23.8M23.8 56.2L18.8 61.2" stroke="#C9AC7A" strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="40" cy="40" r="17" fill="#C9AC7A" stroke="#A78B5B" strokeWidth="2.5" />
          <circle cx="34.5" cy="37.5" r="2.2" fill="#262F38" />
          <circle cx="45.5" cy="37.5" r="2.2" fill="#262F38" />
          <path d="M35 44.5C37 47 43 47 45 44.5" stroke="#262F38" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'bus':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <rect x="11" y="24" width="58" height="30" rx="9" fill="#C9AC7A" stroke="#A78B5B" strokeWidth="2.5" />
          <rect x="17" y="30" width="12" height="10" rx="3" fill="#262F38" opacity="0.85" />
          <rect x="33" y="30" width="12" height="10" rx="3" fill="#262F38" opacity="0.85" />
          <rect x="49" y="30" width="14" height="10" rx="3" fill="#262F38" opacity="0.85" />
          <path d="M12 45H68" stroke="#A78B5B" strokeWidth="2.5" />
          <circle cx="25" cy="56" r="7" fill="#2F3A45" stroke="#EAE6DF" strokeWidth="2.5" />
          <circle cx="55" cy="56" r="7" fill="#2F3A45" stroke="#EAE6DF" strokeWidth="2.5" />
        </svg>
      );
    case 'cup':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <path d="M52 34H58C62 34 64.5 37 64.5 41.5C64.5 46 62 49 58 49H52" stroke="#6C8EAD" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M20 29H54V49C54 57 47.5 63 39.5 63H34.5C26.5 63 20 57 20 49V29Z" fill="#6C8EAD" stroke="#53718D" strokeWidth="2.5" />
          <path d="M31 22C31 19 34 18 34 15M43 22C43 19 46 18 46 15" stroke="#EAE6DF" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'hat':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <circle cx="40" cy="18" r="5.5" fill="#C9AC7A" />
          <path d="M18 52C18 34 27 23 40 23C53 23 62 34 62 52H18Z" fill="#789B84" stroke="#5E7D69" strokeWidth="2.5" />
          <rect x="14" y="48" width="52" height="12" rx="6" fill="#C9AC7A" stroke="#A78B5B" strokeWidth="2.5" />
        </svg>
      );
    case 'bug':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <path d="M33 21L28 14M47 21L52 14" stroke="#9EA8B3" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M18 39H26M54 39H62M20 51H28M52 51H60" stroke="#9EA8B3" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="40" cy="25" r="9" fill="#394552" />
          <ellipse cx="40" cy="46" rx="18" ry="19" fill="#C48A6E" stroke="#A36D53" strokeWidth="2.5" />
          <path d="M40 28V64" stroke="#394552" strokeWidth="2.4" />
          <circle cx="32" cy="42" r="3.2" fill="#262F38" />
          <circle cx="48" cy="42" r="3.2" fill="#262F38" />
          <circle cx="34" cy="53" r="2.8" fill="#262F38" />
          <circle cx="46" cy="53" r="2.8" fill="#262F38" />
        </svg>
      );
    case 'pig':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          {/* Warm dusty clay / terracotta pig — zero harsh pink */}
          <path d="M23 30L18 18L31 23Z" fill="#C48A6E" stroke="#A36D53" strokeWidth="2" strokeLinejoin="round" />
          <path d="M57 30L62 18L49 23Z" fill="#C48A6E" stroke="#A36D53" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="40" cy="43" r="21" fill="#C48A6E" stroke="#A36D53" strokeWidth="2.2" />
          <circle cx="32" cy="36" r="2.6" fill="#262F38" />
          <circle cx="48" cy="36" r="2.6" fill="#262F38" />
          <ellipse cx="40" cy="47" rx="10" ry="7" fill="#D8C2B0" stroke="#A36D53" strokeWidth="1.8" />
          <ellipse cx="36.5" cy="47" rx="1.8" ry="2.6" fill="#262F38" />
          <ellipse cx="43.5" cy="47" rx="1.8" ry="2.6" fill="#262F38" />
        </svg>
      );
    case 'van':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <path d="M12 34C12 27 17 23 24 23H47C54 23 58 27 61 33L67 41C68.5 43 69 45 69 47.5V52C69 54.2 67.2 56 65 56H16C13.8 56 12 54.2 12 52V34Z" fill="#789B84" stroke="#5E7D69" strokeWidth="2.5" />
          <rect x="18" y="29" width="16" height="11" rx="3" fill="#262F38" opacity="0.82" />
          <path d="M39 29H48L56 40H39V29Z" fill="#262F38" opacity="0.82" />
          <circle cx="25" cy="56" r="7" fill="#2F3A45" stroke="#EAE6DF" strokeWidth="2.5" />
          <circle cx="55" cy="56" r="7" fill="#2F3A45" stroke="#EAE6DF" strokeWidth="2.5" />
        </svg>
      );
    case 'owl':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
          <ellipse cx="40" cy="45" rx="20" ry="22" fill="#8D86A8" stroke="#716B8A" strokeWidth="2.5" />
          <path d="M24 27L22 18L31 24M56 27L58 18L49 24" stroke="#716B8A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="32" cy="36" r="7.5" fill="#EAE6DF" />
          <circle cx="48" cy="36" r="7.5" fill="#EAE6DF" />
          <circle cx="32.5" cy="36" r="3.2" fill="#262F38" />
          <circle cx="47.5" cy="36" r="3.2" fill="#262F38" />
          <path d="M37 42H43L40 47.5L37 42Z" fill="#C9AC7A" />
          <ellipse cx="40" cy="56" rx="10" ry="7" fill="#D8D1C4" opacity="0.55" />
        </svg>
      );
  }
}

export type SyllableWordKey =
  | 'elephant'
  | 'rocket'
  | 'excavator'
  | 'turtle'
  | 'astronaut'
  | 'dinosaur'
  | 'firetruck'
  | 'helicopter';

export interface SyllableWordArtProps {
  word: SyllableWordKey;
  size?: number;
  className?: string;
}

export function SyllableWordArt({
  word,
  size = 88,
  className,
}: SyllableWordArtProps) {
  switch (word) {
    case 'elephant':
      return (
        <svg width={size} height={size} viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
          <ellipse cx="30" cy="43" rx="14" ry="18" fill="#53718D" />
          <rect x="26" y="34" width="38" height="27" rx="13" fill="#6C8EAD" />
          <circle cx="56" cy="40" r="13" fill="#6C8EAD" />
          <path d="M67 43C72 45 74 52 70 57C68 59.5 64.5 58.5 64 56" stroke="#6C8EAD" strokeWidth="6" strokeLinecap="round" />
          <rect x="30" y="56" width="8" height="14" rx="4" fill="#53718D" />
          <rect x="48" y="56" width="8" height="14" rx="4" fill="#53718D" />
          <circle cx="59" cy="38" r="2.4" fill="#1C2229" />
        </svg>
      );
    case 'rocket':
      return (
        <svg width={size} height={size} viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
          <path d="M29 53L20 64H32V53Z" fill="#C48A6E" />
          <path d="M59 53L68 64H56V53Z" fill="#C48A6E" />
          <path d="M44 12C53 20 57 34 57 54V60H31V54C31 34 35 20 44 12Z" fill="#EAE6DF" stroke="#9EA8B3" strokeWidth="2.2" />
          <path d="M35.5 24H52.5C50 18.5 47 14.5 44 12C41 14.5 38 18.5 35.5 24Z" fill="#8D86A8" />
          <circle cx="44" cy="38" r="7.5" fill="#6C8EAD" stroke="#394552" strokeWidth="2.4" />
          <path d="M38 64C39.5 71 42 75 44 77C46 75 48.5 71 50 64H38Z" fill="#C9AC7A" />
        </svg>
      );
    case 'excavator':
      return (
        <svg width={size} height={size} viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
          <rect x="14" y="56" width="38" height="12" rx="6" fill="#394552" stroke="#9EA8B3" strokeWidth="2" />
          <circle cx="22" cy="62" r="3" fill="#9EA8B3" />
          <circle cx="33" cy="62" r="3" fill="#9EA8B3" />
          <circle cx="44" cy="62" r="3" fill="#9EA8B3" />
          <rect x="17" y="34" width="28" height="22" rx="6" fill="#C9AC7A" stroke="#A78B5B" strokeWidth="2.2" />
          <rect x="23" y="39" width="14" height="10" rx="2.5" fill="#262F38" opacity="0.85" />
          <path d="M45 43L60 25L71 44" stroke="#C9AC7A" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M66 44H77L73 56C69 56 66 53 66 49V44Z" fill="#6C8EAD" />
        </svg>
      );
    case 'turtle':
      return (
        <svg width={size} height={size} viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
          <circle cx="68" cy="46" r="8" fill="#789B84" />
          <circle cx="71" cy="44" r="1.8" fill="#1C2229" />
          <path d="M22 54C22 36 33 27 45 27C57 27 64 36 64 54H22Z" fill="#5E7D69" stroke="#789B84" strokeWidth="2.5" />
          <path d="M35 32L32 45L45 48L56 44L53 32" stroke="#C9AC7A" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <rect x="24" y="54" width="9" height="11" rx="4.5" fill="#789B84" />
          <rect x="52" y="54" width="9" height="11" rx="4.5" fill="#789B84" />
        </svg>
      );
    case 'astronaut':
      return (
        <svg width={size} height={size} viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
          <rect x="28" y="48" width="32" height="24" rx="10" fill="#EAE6DF" stroke="#9EA8B3" strokeWidth="2.2" />
          <circle cx="44" cy="34" r="18" fill="#EAE6DF" stroke="#9EA8B3" strokeWidth="2.2" />
          <rect x="31" y="25" width="26" height="17" rx="8.5" fill="#2F3A45" stroke="#6C8EAD" strokeWidth="2" />
          <path d="M36 29.5C38 28 41 28 43 29" stroke="#C9AC7A" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
          <rect x="38" y="55" width="12" height="8" rx="3" fill="#6C8EAD" />
        </svg>
      );
    case 'dinosaur':
      return (
        <svg width={size} height={size} viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
          <path d="M16 58C22 57 26 52 30 46H54C61 46 65 51 65 58V67H56V59H41V67H32V59H24" fill="#789B84" />
          <path d="M56 49C57 36 59 24 66 22C71 20.5 75 24 75 28C75 31 71 33 67 33H63" stroke="#789B84" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="44" cy="51" rx="17" ry="11" fill="#789B84" />
          <circle cx="70" cy="25" r="2" fill="#1C2229" />
          <circle cx="40" cy="48" r="3" fill="#5E7D69" />
          <circle cx="49" cy="52" r="2.4" fill="#5E7D69" />
        </svg>
      );
    case 'firetruck':
      return (
        <svg width={size} height={size} viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
          {/* Muted warm terracotta fire engine — zero harsh red */}
          <rect x="13" y="34" width="44" height="24" rx="5" fill="#C48A6E" stroke="#A36D53" strokeWidth="2.2" />
          <path d="M57 37H69C72.5 37 75 39.8 75 43.2V58H57V37Z" fill="#C48A6E" stroke="#A36D53" strokeWidth="2.2" />
          <rect x="61" y="41" width="9" height="8" rx="2" fill="#262F38" opacity="0.85" />
          <path d="M17 28H55M21 24V32M31 24V32M41 24V32M51 24V32" stroke="#C9AC7A" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="27" cy="60" r="7" fill="#2F3A45" stroke="#EAE6DF" strokeWidth="2.5" />
          <circle cx="63" cy="60" r="7" fill="#2F3A45" stroke="#EAE6DF" strokeWidth="2.5" />
        </svg>
      );
    case 'helicopter':
      return (
        <svg width={size} height={size} viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
          <path d="M22 22H68M45 22V31" stroke="#C9AC7A" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M14 44H34" stroke="#6C8EAD" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M14 37V51" stroke="#C9AC7A" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="48" cy="44" rx="20" ry="13" fill="#6C8EAD" stroke="#53718D" strokeWidth="2.2" />
          <path d="M48 34C56 34 63 38 64 44H48V34Z" fill="#262F38" opacity="0.8" />
          <path d="M36 57V64M58 57V64M29 64H67" stroke="#9EA8B3" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}

export interface TenFrameTokenIconProps {
  token: 'star' | 'car' | 'dot';
  size?: number;
  className?: string;
}

export function TenFrameTokenIcon({
  token,
  size = 36,
  className,
}: TenFrameTokenIconProps) {
  switch (token) {
    case 'star':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <path
            d="M20 5.5L24.1 14.1L33.5 15.3L26.6 21.8L28.4 31.2L20 26.6L11.6 31.2L13.4 21.8L6.5 15.3L15.9 14.1L20 5.5Z"
            fill="var(--accent-video)"
            stroke="var(--lip-video)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'car':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <path
            d="M7 22C7 19.5 8.8 18 11 17.5L14 12.5C15 11.2 16.5 10.5 18 10.5H23.5C25.2 10.5 26.7 11.4 27.6 12.8L30 17.5C32 18 33.5 19.8 33.5 22V25.5C33.5 26.9 32.4 28 31 28H9.5C8.1 28 7 26.9 7 25.5V22Z"
            fill="var(--accent-play)"
            stroke="var(--lip-play)"
            strokeWidth="2"
          />
          <circle cx="13.5" cy="28.5" r="3.5" fill="var(--bg-elevated)" stroke="var(--text-primary)" strokeWidth="1.8" />
          <circle cx="27" cy="28.5" r="3.5" fill="var(--bg-elevated)" stroke="var(--text-primary)" strokeWidth="1.8" />
        </svg>
      );
    case 'dot':
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
          <circle
            cx="20"
            cy="20"
            r="13"
            fill="var(--accent-calm)"
            stroke="var(--lip-calm)"
            strokeWidth="2.5"
          />
          <circle cx="20" cy="20" r="6" fill="var(--bg-elevated)" opacity="0.24" />
        </svg>
      );
  }
}

export type PatternItemKey = 'car' | 'tree' | 'star' | 'moon' | 'boat' | 'cloud';

export interface PatternItemIconProps {
  item: PatternItemKey;
  size?: number;
  className?: string;
}

export function PatternItemIcon({
  item,
  size = 44,
  className,
}: PatternItemIconProps) {
  switch (item) {
    case 'car':
      return <TenFrameTokenIcon token="car" size={size} className={className} />;
    case 'star':
      return <TenFrameTokenIcon token="star" size={size} className={className} />;
    case 'tree':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true" className={className}>
          <rect x="19" y="30" width="6" height="9" rx="2" fill="#A78B5B" />
          <path d="M22 6L34 21H28L36 31H8L16 21H10L22 6Z" fill="#789B84" stroke="#5E7D69" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'moon':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true" className={className}>
          <path
            d="M31 27C28.8 28 26.2 28.4 23.6 27.9C17.2 26.7 13 20.8 14.1 14.5C14.5 12 15.6 9.8 17.2 8.1C10.5 9.2 5.9 15.3 6.9 22.4C7.9 29.6 14.4 34.8 21.8 34.4C26.4 34.1 30.3 31.5 32.4 27.8C32.1 27.2 31.6 26.7 31 27Z"
            fill="#8D86A8"
            stroke="#716B8A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'boat':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true" className={className}>
          <path d="M22 8V27" stroke="#A78B5B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M22 10L33 25H22V10Z" fill="#C9AC7A" stroke="#A78B5B" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M9 28H35L31.5 35H12.5L9 28Z" fill="#6C8EAD" stroke="#53718D" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'cloud':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true" className={className}>
          <path
            d="M13 31H31.5C35 31 37.5 28.5 37.5 25.2C37.5 22.2 35.3 19.7 32.4 19.4C31.4 14.8 27.3 11.5 22.5 11.5C17.4 11.5 13.2 15.2 12.6 20.1C9.4 20.5 7 23.1 7 26.2C7 29 9.7 31 13 31Z"
            fill="#D8D1C4"
            stroke="#9EA8B3"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
