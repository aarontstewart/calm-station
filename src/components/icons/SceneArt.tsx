import type { BuddySceneKey, ScenerySceneId } from '../../types/app';

export interface StorySceneArtProps {
  scene: BuddySceneKey;
  className?: string;
}

export function StorySceneArt({ scene, className }: StorySceneArtProps) {
  switch (scene) {
    case 'pine-cabin':
      return (
        <svg viewBox="0 0 320 180" fill="none" aria-hidden="true" className={className}>
          <rect width="320" height="180" rx="20" fill="#222A33" />
          <circle cx="255" cy="42" r="18" fill="#C9AC7A" opacity="0.72" />
          <path d="M0 132Q85 96 170 124T320 116V180H0Z" fill="#2B3642" />
          <path d="M0 148Q120 124 230 144T320 138V180H0Z" fill="#32414B" />
          {/* Pine trees */}
          <path d="M52 84L68 134H36L52 84Z" fill="#5E7D69" />
          <path d="M84 96L97 136H71L84 96Z" fill="#789B84" opacity="0.8" />
          <path d="M266 90L282 138H250L266 90Z" fill="#5E7D69" />
          {/* Cozy timber cabin */}
          <rect x="134" y="106" width="66" height="44" rx="4" fill="#A36D53" />
          <path d="M126 110L167 78L208 110H126Z" fill="#716B8A" />
          <rect x="184" y="80" width="9" height="18" rx="2" fill="#53718D" />
          <path d="M189 75C191 68 197 65 196 58" stroke="#EAE6DF" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
          <rect x="148" y="118" width="16" height="14" rx="3" fill="#C9AC7A" />
          <rect x="172" y="122" width="14" height="28" rx="3" fill="#5E4539" />
        </svg>
      );

    case 'snowy-path':
      return (
        <svg viewBox="0 0 320 180" fill="none" aria-hidden="true" className={className}>
          <rect width="320" height="180" rx="20" fill="#232C36" />
          <circle cx="72" cy="40" r="15" fill="#EAE6DF" opacity="0.7" />
          <path d="M0 124Q110 100 220 120T320 112V180H0Z" fill="#394552" />
          <path d="M0 144Q150 126 320 142V180H0Z" fill="#D8D1C4" opacity="0.25" />
          {/* Winding calm snow path */}
          <path d="M145 180C150 156 172 146 162 128C155 116 168 108 175 104" stroke="#EAE6DF" strokeWidth="14" strokeLinecap="round" opacity="0.52" />
          <path d="M60 88L75 134H45L60 88Z" fill="#5E7D69" />
          <path d="M242 84L259 136H225L242 84Z" fill="#5E7D69" />
          <path d="M276 98L290 138H262L276 98Z" fill="#789B84" opacity="0.75" />
          {/* Soft snow dots */}
          <circle cx="115" cy="48" r="2.5" fill="#EAE6DF" opacity="0.5" />
          <circle cx="188" cy="36" r="2" fill="#EAE6DF" opacity="0.45" />
          <circle cx="222" cy="64" r="2.5" fill="#EAE6DF" opacity="0.5" />
          <circle cx="142" cy="74" r="2" fill="#EAE6DF" opacity="0.4" />
        </svg>
      );

    case 'starry-night':
      return (
        <svg viewBox="0 0 320 180" fill="none" aria-hidden="true" className={className}>
          <rect width="320" height="180" rx="20" fill="#1F2731" />
          {/* Crescent moon */}
          <path d="M244 48C236 52 225 46 226 37C226.4 33 228 29.8 231 27.6C220 29 213 39 215 50C217 61 227 68 238 66C243 65 247 62 249.5 57.5C248 54 246.5 47 244 48Z" fill="#C9AC7A" />
          {/* Quiet stars */}
          <circle cx="64" cy="38" r="2.6" fill="#EAE6DF" opacity="0.8" />
          <circle cx="112" cy="28" r="2" fill="#C9AC7A" opacity="0.8" />
          <circle cx="152" cy="54" r="2.4" fill="#EAE6DF" opacity="0.7" />
          <circle cx="96" cy="70" r="1.8" fill="#EAE6DF" opacity="0.6" />
          <circle cx="188" cy="34" r="2.2" fill="#8D86A8" />
          <path d="M64 38L112 28L152 54" stroke="#9EA8B3" strokeWidth="1" strokeDasharray="3 4" opacity="0.4" />
          {/* Soft sleeping hills */}
          <path d="M0 138Q90 104 190 132T320 122V180H0Z" fill="#2C3644" />
          <path d="M0 154Q140 128 320 152V180H0Z" fill="#394552" />
        </svg>
      );

    case 'campfire':
      return (
        <svg viewBox="0 0 320 180" fill="none" aria-hidden="true" className={className}>
          <rect width="320" height="180" rx="20" fill="#212830" />
          <circle cx="160" cy="126" r="56" fill="#C9AC7A" opacity="0.12" />
          <path d="M0 134Q160 116 320 134V180H0Z" fill="#2A333D" />
          {/* Soft pine silhouettes */}
          <path d="M46 82L64 132H28L46 82Z" fill="#394552" />
          <path d="M272 86L289 132H255L272 86Z" fill="#394552" />
          {/* Crossed logs */}
          <rect x="130" y="136" width="60" height="10" rx="5" transform="rotate(-10 130 136)" fill="#A36D53" />
          <rect x="132" y="128" width="60" height="10" rx="5" transform="rotate(10 132 128)" fill="#8B5B44" />
          {/* Warm stylized flame */}
          <path d="M160 88C173 102 178 115 178 124C178 134 170 140 160 140C150 140 142 134 142 124C142 115 147 102 160 88Z" fill="#C48A6E" />
          <path d="M160 104C167 112 170 119 170 125C170 131 165.5 135 160 135C154.5 135 150 131 150 125C150 119 153 112 160 104Z" fill="#C9AC7A" />
          {/* Calm stones */}
          <ellipse cx="136" cy="148" rx="9" ry="5" fill="#53718D" opacity="0.8" />
          <ellipse cx="160" cy="151" rx="10" ry="5" fill="#6C8EAD" opacity="0.7" />
          <ellipse cx="184" cy="148" rx="9" ry="5" fill="#53718D" opacity="0.8" />
        </svg>
      );

    case 'owl':
      return (
        <svg viewBox="0 0 320 180" fill="none" aria-hidden="true" className={className}>
          <rect width="320" height="180" rx="20" fill="#222933" />
          <circle cx="160" cy="76" r="46" fill="#C9AC7A" opacity="0.22" />
          <circle cx="160" cy="76" r="34" fill="#C9AC7A" opacity="0.34" />
          {/* Calm branch */}
          <path d="M36 132C110 122 210 124 290 138" stroke="#5E7D69" strokeWidth="10" strokeLinecap="round" />
          {/* Perched cozy owl */}
          <ellipse cx="160" cy="94" rx="28" ry="32" fill="#8D86A8" />
          <circle cx="149" cy="84" r="9" fill="#EAE6DF" />
          <circle cx="171" cy="84" r="9" fill="#EAE6DF" />
          <circle cx="150" cy="84" r="4" fill="#262F38" />
          <circle cx="170" cy="84" r="4" fill="#262F38" />
          <path d="M156 92H164L160 99L156 92Z" fill="#C9AC7A" />
          <ellipse cx="160" cy="111" rx="14" ry="10" fill="#D8D1C4" opacity="0.45" />
        </svg>
      );

    case 'vehicles':
      return (
        <svg viewBox="0 0 320 180" fill="none" aria-hidden="true" className={className}>
          <rect width="320" height="180" rx="20" fill="#232C35" />
          <path d="M0 122Q90 88 180 116T320 108V180H0Z" fill="#32414B" />
          <rect x="0" y="136" width="320" height="44" fill="#2A333D" />
          <path d="M24 156H60M94 156H130M164 156H200M234 156H270" stroke="#C9AC7A" strokeWidth="3.5" strokeLinecap="round" opacity="0.45" />
          {/* Cozy camper bus */}
          <rect x="100" y="92" width="118" height="46" rx="14" fill="#6C8EAD" />
          <rect x="114" y="102" width="26" height="16" rx="4" fill="#EAE6DF" opacity="0.75" />
          <rect x="148" y="102" width="26" height="16" rx="4" fill="#EAE6DF" opacity="0.75" />
          <rect x="182" y="102" width="24" height="16" rx="4" fill="#C9AC7A" opacity="0.8" />
          <circle cx="128" cy="140" r="11" fill="#262F38" stroke="#EAE6DF" strokeWidth="3.5" />
          <circle cx="190" cy="140" r="11" fill="#262F38" stroke="#EAE6DF" strokeWidth="3.5" />
        </svg>
      );

    case 'space':
      return (
        <svg viewBox="0 0 320 180" fill="none" aria-hidden="true" className={className}>
          <rect width="320" height="180" rx="20" fill="#1F2530" />
          <circle cx="52" cy="40" r="2.2" fill="#EAE6DF" opacity="0.75" />
          <circle cx="96" cy="128" r="2" fill="#C9AC7A" opacity="0.7" />
          <circle cx="268" cy="48" r="2.6" fill="#EAE6DF" opacity="0.75" />
          <circle cx="240" cy="136" r="2" fill="#EAE6DF" opacity="0.6" />
          {/* Ringed lavender planet */}
          <circle cx="152" cy="92" r="34" fill="#8D86A8" />
          <ellipse cx="152" cy="92" rx="64" ry="15" transform="rotate(-16 152 92)" stroke="#C9AC7A" strokeWidth="5" opacity="0.82" />
          {/* Small calm moon */}
          <circle cx="246" cy="84" r="14" fill="#6C8EAD" opacity="0.82" />
          <circle cx="242" cy="80" r="3" fill="#53718D" />
          <circle cx="250" cy="88" r="2.2" fill="#53718D" />
        </svg>
      );

    case 'animals':
      return (
        <svg viewBox="0 0 320 180" fill="none" aria-hidden="true" className={className}>
          <rect width="320" height="180" rx="20" fill="#242E34" />
          <circle cx="254" cy="44" r="16" fill="#C9AC7A" opacity="0.6" />
          <path d="M0 126Q100 98 205 122T320 116V180H0Z" fill="#3B5046" />
          <path d="M0 144Q150 126 320 144V180H0Z" fill="#5E7D69" opacity="0.65" />
          {/* Cozy forest bear silhouette */}
          <ellipse cx="154" cy="126" rx="34" ry="22" fill="#A36D53" />
          <circle cx="186" cy="112" r="15" fill="#C48A6E" />
          <circle cx="179" cy="100" r="5" fill="#A36D53" />
          <circle cx="192" cy="100" r="5" fill="#A36D53" />
          <circle cx="192" cy="111" r="2.2" fill="#1C2229" />
          <rect x="132" y="138" width="12" height="16" rx="6" fill="#A36D53" />
          <rect x="166" y="138" width="12" height="16" rx="6" fill="#A36D53" />
        </svg>
      );

    case 'calm':
      return (
        <svg viewBox="0 0 320 180" fill="none" aria-hidden="true" className={className}>
          <rect width="320" height="180" rx="20" fill="#222B35" />
          <circle cx="160" cy="72" r="26" fill="#C9AC7A" opacity="0.45" />
          <path d="M0 116Q80 86 160 112T320 104V132H0Z" fill="#394552" />
          <rect x="0" y="120" width="320" height="60" fill="#2E3D4B" />
          {/* Gentle water reflections */}
          <path d="M132 134H188M144 146H176M150 158H170" stroke="#C9AC7A" strokeWidth="3.2" strokeLinecap="round" opacity="0.5" />
          {/* Calm hills */}
          <path d="M0 120L64 88L128 120H0Z" fill="#5E7D69" opacity="0.55" />
          <path d="M196 120L262 84L320 116V120H196Z" fill="#5E7D69" opacity="0.55" />
        </svg>
      );
  }
}

export interface CalmSceneryArtProps {
  scene: ScenerySceneId;
  playing: boolean;
  className?: string;
}

export function CalmSceneryArt({
  scene,
  playing,
  className,
}: CalmSceneryArtProps) {
  switch (scene) {
    case 'slow-clouds':
      return (
        <svg
          viewBox="0 0 400 225"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <style>{`
            @media (prefers-reduced-motion: no-preference) {
              .cs-cloud-slow {
                animation: csDriftA 34s ease-in-out infinite alternate;
              }
              .cs-cloud-mid {
                animation: csDriftB 26s ease-in-out infinite alternate;
              }
              .cs-paused {
                animation-play-state: paused !important;
              }
              @keyframes csDriftA {
                from { transform: translateX(-14px); }
                to { transform: translateX(18px); }
              }
              @keyframes csDriftB {
                from { transform: translateX(16px); }
                to { transform: translateX(-16px); }
              }
            }
          `}</style>
          {/* Matte twilight sky layers */}
          <rect width="400" height="225" fill="#222B35" />
          <rect y="95" width="400" height="130" fill="#2B3744" opacity="0.7" />
          <circle cx="295" cy="64" r="24" fill="#C9AC7A" opacity="0.55" />
          <circle cx="295" cy="64" r="38" fill="#C9AC7A" opacity="0.14" />

          {/* Drifting cloud layer 1 */}
          <g className={playing ? 'cs-cloud-slow' : 'cs-cloud-slow cs-paused'}>
            <path
              d="M54 88H146C157 88 166 80 166 70C166 61 159 53 149 52C146 39 134 30 120 30C106 30 94 39 90 52C86 50 81 49 76 49C62 49 50 59 50 72C50 81 52 88 54 88Z"
              fill="#6C8EAD"
              opacity="0.42"
            />
            <path
              d="M238 112H334C344 112 352 104 352 95C352 86 345 79 336 78C332 66 320 58 307 58C294 58 283 66 279 77C274 75 268 75 263 75C249 75 238 85 238 97C238 105 238 112 238 112Z"
              fill="#8D86A8"
              opacity="0.34"
            />
          </g>

          {/* Drifting cloud layer 2 */}
          <g className={playing ? 'cs-cloud-mid' : 'cs-cloud-mid cs-paused'}>
            <path
              d="M116 124H232C244 124 252 116 252 106C252 97 245 89 235 88C230 74 217 65 202 65C187 65 174 74 169 87C164 84 157 83 151 83C135 83 122 94 122 108C122 116 116 124 116 124Z"
              fill="#EAE6DF"
              opacity="0.22"
            />
          </g>

          {/* Calm mountain horizon */}
          <path d="M0 166Q95 126 198 158T400 148V225H0Z" fill="#394552" />
          <path d="M0 184Q150 156 290 180T400 172V225H0Z" fill="#262F38" />
        </svg>
      );

    case 'gentle-ocean':
      return (
        <svg
          viewBox="0 0 400 225"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <style>{`
            @media (prefers-reduced-motion: no-preference) {
              .cs-wave-a {
                animation: csSwellA 16s ease-in-out infinite alternate;
              }
              .cs-wave-b {
                animation: csSwellB 20s ease-in-out infinite alternate;
              }
              .cs-boat {
                animation: csBoat 12s ease-in-out infinite alternate;
              }
              .cs-paused {
                animation-play-state: paused !important;
              }
              @keyframes csSwellA {
                from { transform: translateX(-10px); }
                to { transform: translateX(10px); }
              }
              @keyframes csSwellB {
                from { transform: translateX(12px); }
                to { transform: translateX(-12px); }
              }
              @keyframes csBoat {
                from { transform: translateY(-2px); }
                to { transform: translateY(3px); }
              }
            }
          `}</style>
          <rect width="400" height="225" fill="#202832" />
          <circle cx="200" cy="84" r="28" fill="#C9AC7A" opacity="0.58" />
          <circle cx="200" cy="84" r="46" fill="#C9AC7A" opacity="0.14" />

          {/* Calm sea horizon */}
          <rect y="114" width="400" height="111" fill="#2B3D4E" />

          {/* Distant quiet sailboat */}
          <g className={playing ? 'cs-boat' : 'cs-boat cs-paused'}>
            <path d="M294 86L310 110H294V86Z" fill="#EAE6DF" opacity="0.7" />
            <path d="M282 112H316L310 119H288L282 112Z" fill="#A36D53" />
          </g>

          {/* Soft moonlight shimmer */}
          <path
            d="M170 132H230M182 146H218M190 160H210"
            stroke="#C9AC7A"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.45"
          />

          {/* Layered slow swells */}
          <g className={playing ? 'cs-wave-a' : 'cs-wave-a cs-paused'}>
            <path
              d="M-24 152Q46 138 116 152T256 152T396 152T436 152V225H-24Z"
              fill="#53718D"
              opacity="0.42"
            />
          </g>
          <g className={playing ? 'cs-wave-b' : 'cs-wave-b cs-paused'}>
            <path
              d="M-24 180Q56 166 136 180T296 180T436 180V225H-24Z"
              fill="#3A5268"
              opacity="0.72"
            />
          </g>
        </svg>
      );

    case 'cabin-dusk':
      return (
        <svg
          viewBox="0 0 400 225"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <style>{`
            @media (prefers-reduced-motion: no-preference) {
              .cs-glow {
                animation: csGlow 7s ease-in-out infinite alternate;
              }
              .cs-smoke {
                animation: csSmoke 14s ease-in-out infinite alternate;
              }
              .cs-paused {
                animation-play-state: paused !important;
              }
              @keyframes csGlow {
                from { opacity: 0.58; }
                to { opacity: 0.92; }
              }
              @keyframes csSmoke {
                from { transform: translateY(3px); opacity: 0.25; }
                to { transform: translateY(-6px); opacity: 0.52; }
              }
            }
          `}</style>
          <rect width="400" height="225" fill="#1F2630" />
          {/* Gentle twilight stars */}
          <circle cx="78" cy="42" r="2.2" fill="#EAE6DF" opacity="0.65" />
          <circle cx="144" cy="30" r="1.8" fill="#C9AC7A" opacity="0.7" />
          <circle cx="316" cy="48" r="2.4" fill="#EAE6DF" opacity="0.7" />
          <circle cx="268" cy="34" r="1.8" fill="#8D86A8" opacity="0.8" />
          {/* Distant dusk ridge */}
          <path d="M0 154Q120 116 240 144T400 136V225H0Z" fill="#2A3440" />
          <path d="M0 174Q170 148 400 172V225H0Z" fill="#32414B" />

          {/* Pine silhouettes */}
          <path d="M62 104L82 164H42L62 104Z" fill="#5E7D69" />
          <path d="M104 120L120 166H88L104 120Z" fill="#789B84" opacity="0.72" />
          <path d="M326 106L348 166H304L326 106Z" fill="#5E7D69" />
          <path d="M290 124L306 168H274L290 124Z" fill="#789B84" opacity="0.68" />

          {/* Chimney & slow curling smoke */}
          <rect x="226" y="102" width="11" height="24" rx="2" fill="#53718D" />
          <g className={playing ? 'cs-smoke' : 'cs-smoke cs-paused'}>
            <path
              d="M231 96C233 84 244 82 244 70C244 62 238 58 242 50"
              stroke="#EAE6DF"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>

          {/* Cozy A-frame cabin */}
          <path d="M144 176L200 94L256 176H144Z" fill="#716B8A" />
          <path d="M162 176L200 114L238 176H162Z" fill="#A36D53" />
          {/* Warm lantern window */}
          <g className={playing ? 'cs-glow' : 'cs-glow cs-paused'}>
            <circle cx="200" cy="148" r="24" fill="#C9AC7A" opacity="0.22" />
            <rect x="187" y="138" width="26" height="22" rx="4" fill="#C9AC7A" />
            <path d="M200 138V160M187 149H213" stroke="#A36D53" strokeWidth="2.2" />
          </g>
        </svg>
      );
  }
}
