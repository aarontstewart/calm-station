# Calm Station — Sensory-Safe Design System

Authoritative visual, interaction, and architecture reference for all **Calm Station** components and feature lanes. Every Wave 2 and Wave 3 contributor must follow these tokens and constraints without exception.

---

## 1. Color Palette & Themes

Evening Calm (`data-theme="evening"`) is the default low-glare theme. Day Calm (`data-theme="day"`) is a warm matte paper theme toggled in Parent Zone.

### Surfaces & Ink

| Token | Evening Calm (`evening`, default) | Day Calm (`day`) | Tailwind v4 Utility |
|---|---|---|---|
| `--bg-app` | `#1C2229` | `#F4F1EA` | `bg-app` |
| `--bg-card` | `#262F38` | `#E9E4D9` | `bg-card` |
| `--bg-elevated` | `#2F3A45` | `#FAF8F4` | `bg-elevated` |
| `--text-primary` | `#EAE6DF` | `#2B303A` | `text-ink` |
| `--text-muted` | `#9EA8B3` | `#666F7A` | `text-muted` |
| `--border-hairline` | `#394552` | `#D8D1C4` | `border-hairline` |
| `--lip-card` | `#1A2128` | `#CEC5B4` | `border-b-lip-card` |

### Desaturated Lane & Semantic Accents (Shared Across Themes)

Every accent is paired with a darkened **tactile bottom lip** (`border-b-4`) and a subtle translucent tint (`--surface-*`).

| Purpose (`AccentKey`) | Accent Token | Hex | Bottom Lip Token | Lip Hex | Soft Tint Var |
|---|---|---|---|---|---|
| Listen (`audio`) | `--accent-audio` | `#6C8EAD` | `--lip-audio` | `#53718D` | `--surface-audio` |
| Watch (`video`) | `--accent-video` | `#C9AC7A` | `--lip-video` | `#A78B5B` | `--surface-video` |
| AI Buddy (`buddy`) | `--accent-buddy` | `#8D86A8` | `--lip-buddy` | `#716B8A` | `--surface-buddy` |
| Play (`play`) | `--accent-play` | `#C48A6E` | `--lip-play` | `#A36D53` | `--surface-play` |
| Calm / Ready (`calm`) | `--accent-calm` | `#789B84` | `--lip-calm` | `#5E7D69` | `--surface-calm` |
| Gentle Hint (`hint`) | `--accent-hint` | `#BFA270` | `--lip-hint` | `#9F8354` | `--surface-hint` |

High-legibility ink on solid accent pills: `--text-on-accent: #1C2229` (`text-on-accent`).

---

## 2. Typography

- **Primary UI / Body**: `Lexend` (weights `400`, `500`, `600`) via `--font-sans` / `font-sans`. Generous letter-spacing and open apertures for low visual crowding.
- **Display / Headings / Letters / Numerals**: `Nunito` (weights `600`, `700`, `800`) via `--font-display` / `font-display`. Rounded friendly letterforms for CVC phonics and number tiles.
- **Numeric Stability**: Always apply `tabular-nums` on ten-frame counters, drum counters, volume percentages, PIN digits, and timer readouts.
- **Non-Reader Rule**: Kid-facing tiles and buttons use **icons + 1–2 short words max** (e.g., `Listen`, `Watch`, `AI Buddy`, `Play`, `More`, `Simpler`, `Again`, `New`, `All Done`). Every kid-facing screen includes a calm `SpeakerPill` that speaks instructions aloud on tap.

---

## 3. Tactile Montessori Geometry & Spacing

- **Cards & Tiles**: Matte `rounded-3xl` (`1.5rem`), `1px` solid hairline border (`border border-hairline`), and tactile `border-b-4` bottom lip (`border-b-lip-card` or lane lip token). Zero harsh drop shadows or glowing neon outlines.
- **Touch Targets**:
  - Phone (`390×844`): **>= 72px** minimum height/width on all kid-facing interactive targets (`min-h-[72px] min-w-[72px]`).
  - Tablet (`1024×768`): **>= 96px** minimum height/width on primary lane and choice tiles (`md:min-h-[96px]`).
- **Negative Space**: Target **~40% open breathing room** per screen. Avoid dense grids, sidebars, or cluttered toolbars on kid screens.
- **Navigation Depth**: Maximum **2 taps from Home** to any activity. Every sub-screen shows a clear `← Home` pill in the top-left of `TopBar`.

---

## 4. Motion & Dialogs

- **Opt-In Motion Only**: Wrap all transitions and keyframes in `@media (prefers-reduced-motion: no-preference)`. Provided CSS helpers in `src/index.css`:
  - `.calm-transition`: gentle `200ms ease-out` transition on `transform`, `opacity`, `background-color`, `border-color`.
  - `.calm-press`: tactile press depression (`translateY(2px) scale(0.97)`) on `:active`.
  - `.calm-breathe`: slow `4s` opacity-only breathing bar (`0.52` ↔ `0.94`), completely static under reduced motion.
  - `.calm-fade-in`: `220ms ease-out` soft reveal.
- **Native `<dialog>`**: Use `<dialog>` + `.showModal()` for `FeelingSheet`, `PinGateModal`, Break Ritual, and confirmation overlays. `src/index.css` already applies `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop`. Never lock `body` overflow manually.
- **Print Styles**: Use `.no-print` for interactive chrome and `.print-only` / `.print-card` for Parent Zone's one-page Playbook (`window.print()`).

---

## 5. Strict Sensory-Safety Bans (Zero Tolerance)

These patterns are **strictly forbidden** anywhere in `src/` or `index.html`:

1. **NO pure extremes or harsh reds**: Never use `#000000`, `#FFFFFF`, `#ff0000` (case-insensitive), or Tailwind `red-*`, `rose-*`, `pink-*` utility classes. Use `#BFA270` (`--accent-hint`) for gentle retry hints and soft opacity dimming (`opacity-40`) instead of error states.
2. **NO jarring animations**: Never use `animate-bounce`, `animate-pulse`, `animate-spin`, shaking error cards, blinking cursors, confetti bursts, or flashes.
3. **NO browser popup dialogs**: Never call `alert()`, `confirm()`, or `prompt()`. Use native `<dialog>` or calm inline two-step confirmation buttons.
4. **NO autoplay**: Never use the HTML `autoplay` attribute, `autoplay=1` in embeds, or play audio/speech on page load without an explicit user gesture.
5. **NO fail states or countdown panic**: Games never buzz, deduct points, or show red X marks. Timers are silent draining bars or softly fading dots.

---

## 6. Wave 1 Shared Contracts Reference

- **Types**: `src/types/app.ts` (`ThemeMode`, `LaneId`, `KidLaneId`, `FeelingId`, `EnergyLevel`, `BuddyMode`, `SoundscapeId`, `AccentKey`, `ScenerySceneId`, `CuratedVideo`, `LocalAudioTrackMeta`, `TopicPack`, `ResetTrigger`, `ResetTool`, `SettleDuration`, `ResetLogEntry`, `ParentSettings`, `BuddyChoice`, `AITurnRequest`, `AITurnResponse`, `AIProvider`, `AudioPlaybackState`).
- **Storage**: `src/lib/storage.ts` (`SETTINGS_STORAGE_KEY`, `LOGS_STORAGE_KEY`, `DEFAULT_SETTINGS`, `loadSettings`, `saveSettings`, `loadResetLogs`, `addResetLog`, `clearAllLocalData`, `applyThemeToDocument`, `toSafeYouTubeEmbedUrl`, `extractYouTubeVideoId`).
- **Local MP3 Store**: `src/lib/audioStore.ts` (`saveAudioBlob`, `getAudioBlob`, `deleteAudioBlob`, `clearAllAudioBlobs`).
- **Web Audio Engine**: `src/lib/calmAudio.ts` (`setVolumeCeiling`, `getVolumeCeiling`, `setSoundscapeVolume`, `getSoundscapeVolume`, `playTap`, `playDrumBeat`, `playSuccess`, `playGentleHint`, `playWrapUp`, `startSoundscape`, `stopSoundscape`, `getActiveSoundscape`, `startLocalTrack`, `stopAllMedia`, `getAudioState`, `subscribeAudioState`).
- **Locked Voice Engine**: `src/lib/voice.ts` (`speak`, `speakSequence`, `stopSpeaking`, `setVoiceRate`, `getVoiceRate`, `setTooLoudPace`, `getTooLoudPace`, `isSpeaking`, `subscribeSpeaking`).
