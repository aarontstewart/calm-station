import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ListenIcon,
  PauseCircleIcon,
  PlayCircleIcon,
  VolumeIcon,
} from '../../components/icons';
import { CalmButton, CalmCard, SpeakerPill } from '../../components/ui';
import { getAudioBlob } from '../../lib/audioStore';
import {
  getAudioState,
  playTap,
  setSoundscapeVolume,
  startLocalTrack,
  startSoundscape,
  stopAllMedia,
  stopSoundscape,
  subscribeAudioState,
} from '../../lib/calmAudio';
import type {
  AudioPlaybackState,
  LocalAudioTrackMeta,
  SoundscapeId,
} from '../../types/app';

export interface ListenScreenProps {
  localTracks: LocalAudioTrackMeta[];
  volumeCeiling: number;
}

interface SoundscapeCardMeta {
  id: SoundscapeId;
  title: string;
}

const SOUNDSCAPES: SoundscapeCardMeta[] = [
  { id: 'warm-rain', title: 'Warm Rain' },
  { id: 'soft-drift', title: 'Soft Drift' },
  { id: 'ocean-waves', title: 'Ocean Waves' },
  { id: 'quiet-chimes', title: 'Quiet Chimes' },
];

const LISTEN_PROMPT = 'Tap a sound to listen.';
const URL_REVOKE_DELAY_MS = 1200;

function SoundscapeGlyph({ id }: { id: SoundscapeId }) {
  switch (id) {
    case 'warm-rain':
      return (
        <svg
          width="44"
          height="44"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="shrink-0 text-accent-audio"
        >
          <path
            d="M14 23a7 7 0 0 1 1.4-13.86A9.5 9.5 0 0 1 33.8 11a6.5 6.5 0 0 1 .7 12H14Z"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="var(--surface-audio)"
          />
          <path
            d="M17 30l-1.5 5M24.5 31l-1.5 6M32 30l-1.5 5"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'soft-drift':
      return (
        <svg
          width="44"
          height="44"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="shrink-0 text-accent-audio"
        >
          <path
            d="M9 19c4-3.5 9-3.5 13 0s9 3.5 13 0M11 28c4-3.5 9-3.5 13 0s9 3.5 13 0M14 36c3.5-2.5 7.5-2.5 11 0s7.5 2.5 11 0"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'ocean-waves':
      return (
        <svg
          width="44"
          height="44"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="shrink-0 text-accent-audio"
        >
          <path
            d="M7 22c3.5-4 7.5-4 11 0s7.5 4 11 0 7.5-4 12 0"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M7 31c3.5-4 7.5-4 11 0s7.5 4 11 0 7.5-4 12 0"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.72"
          />
        </svg>
      );
    case 'quiet-chimes':
      return (
        <svg
          width="44"
          height="44"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="shrink-0 text-accent-audio"
        >
          <path
            d="M11 12h26"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M17 12v18M24 12v24M31 12v14"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="17" cy="33" r="2.2" fill="currentColor" />
          <circle cx="24" cy="39" r="2.2" fill="currentColor" />
          <circle cx="31" cy="29" r="2.2" fill="currentColor" />
        </svg>
      );
  }
}

export function ListenScreen({
  localTracks,
  volumeCeiling,
}: ListenScreenProps) {
  const [audioState, setAudioState] = useState<AudioPlaybackState>(() =>
    getAudioState()
  );
  const [lastSoundscape, setLastSoundscape] =
    useState<SoundscapeId>('warm-rain');
  const [unavailableTrackId, setUnavailableTrackId] = useState<string | null>(
    null
  );

  // Track object URLs created for IndexedDB local audio tracks for safe revocation
  const blobUrlsRef = useRef<Map<string, string>>(new Map());
  const revokeTimersRef = useRef<Set<number>>(new Set());
  const localLoadGenRef = useRef(0);

  const safeCeiling = useMemo(
    () => Math.min(1, Math.max(0.1, volumeCeiling)),
    [volumeCeiling]
  );

  const scheduleUrlRevoke = useCallback((url: string, delayMs: number) => {
    if (delayMs <= 0) {
      URL.revokeObjectURL(url);
      return;
    }
    const timerId = window.setTimeout(() => {
      revokeTimersRef.current.delete(timerId);
      URL.revokeObjectURL(url);
    }, delayMs);
    revokeTimersRef.current.add(timerId);
  }, []);

  const releaseInactiveBlobUrls = useCallback(
    (activeTrackId: string | null, delayMs: number) => {
      for (const [trackId, url] of blobUrlsRef.current.entries()) {
        if (trackId !== activeTrackId) {
          blobUrlsRef.current.delete(trackId);
          scheduleUrlRevoke(url, delayMs);
        }
      }
    },
    [scheduleUrlRevoke]
  );

  useEffect(() => {
    const unsubscribe = subscribeAudioState((next) => {
      setAudioState(next);
      if (next.activeSoundscape) {
        setLastSoundscape(next.activeSoundscape);
      }
      releaseInactiveBlobUrls(
        next.activeKind === 'local' ? next.activeLocalTrackId : null,
        URL_REVOKE_DELAY_MS
      );
    });

    return () => {
      unsubscribe();
      const snapshot = getAudioState();
      const playingLocalId =
        snapshot.activeKind === 'local' ? snapshot.activeLocalTrackId : null;

      // Immediately revoke any inactive blob URLs
      for (const [trackId, url] of blobUrlsRef.current.entries()) {
        if (trackId !== playingLocalId) {
          blobUrlsRef.current.delete(trackId);
          URL.revokeObjectURL(url);
        }
      }

      // If a local track continues playing after leaving Listen, revoke its URL once it stops
      if (playingLocalId) {
        const activeUrl = blobUrlsRef.current.get(playingLocalId);
        if (activeUrl) {
          blobUrlsRef.current.delete(playingLocalId);
          const stopWatcher = subscribeAudioState((laterState) => {
            if (
              laterState.activeKind !== 'local' ||
              laterState.activeLocalTrackId !== playingLocalId
            ) {
              stopWatcher();
              window.setTimeout(() => {
                URL.revokeObjectURL(activeUrl);
              }, URL_REVOKE_DELAY_MS);
            }
          });
        }
      }

      for (const timerId of revokeTimersRef.current) {
        window.clearTimeout(timerId);
      }
      revokeTimersRef.current.clear();
    };
  }, [releaseInactiveBlobUrls]);

  const handleToggleSoundscape = useCallback(
    (id: SoundscapeId, withTapSound = false) => {
      localLoadGenRef.current += 1;
      setUnavailableTrackId(null);
      if (
        audioState.activeKind === 'soundscape' &&
        audioState.activeSoundscape === id
      ) {
        if (withTapSound) playTap();
        stopSoundscape();
        return;
      }
      setLastSoundscape(id);
      startSoundscape(id);
    },
    [audioState.activeKind, audioState.activeSoundscape]
  );

  const handleToggleLocalTrack = useCallback(
    async (track: LocalAudioTrackMeta, withTapSound = false) => {
      setUnavailableTrackId(null);

      if (
        audioState.activeKind === 'local' &&
        audioState.activeLocalTrackId === track.id
      ) {
        if (withTapSound) playTap();
        stopAllMedia();
        return;
      }

      const requestGen = ++localLoadGenRef.current;
      const blob = await getAudioBlob(track.id);
      if (requestGen !== localLoadGenRef.current) {
        return;
      }
      if (!blob) {
        setUnavailableTrackId(track.id);
        return;
      }

      const existingUrl = blobUrlsRef.current.get(track.id);
      if (existingUrl) {
        scheduleUrlRevoke(existingUrl, URL_REVOKE_DELAY_MS);
      }

      const objectUrl = URL.createObjectURL(blob);
      blobUrlsRef.current.set(track.id, objectUrl);

      await startLocalTrack(track.id, objectUrl);
    },
    [audioState.activeKind, audioState.activeLocalTrackId, scheduleUrlRevoke]
  );

  const handleMasterPlayPause = useCallback(() => {
    if (audioState.isPlaying) {
      stopAllMedia();
      return;
    }
    startSoundscape(lastSoundscape);
  }, [audioState.isPlaying, lastSoundscape]);

  const maxPercent = Math.round(safeCeiling * 100);
  const currentPercent = Math.min(
    maxPercent,
    Math.max(0, Math.round(audioState.soundscapeVolume * safeCeiling * 100))
  );

  const applyVolumePercent = useCallback(
    (nextPercent: number) => {
      const clamped = Math.min(maxPercent, Math.max(0, nextPercent));
      const normalized =
        safeCeiling > 0 ? Math.min(1, clamped / (safeCeiling * 100)) : 0;
      setSoundscapeVolume(normalized);
    },
    [maxPercent, safeCeiling]
  );

  const activeTitle = useMemo(() => {
    if (audioState.activeKind === 'soundscape' && audioState.activeSoundscape) {
      return (
        SOUNDSCAPES.find((s) => s.id === audioState.activeSoundscape)?.title ??
        'Soundscape'
      );
    }
    if (audioState.activeKind === 'local' && audioState.activeLocalTrackId) {
      return (
        localTracks.find((t) => t.id === audioState.activeLocalTrackId)
          ?.title ?? 'Calm Track'
      );
    }
    return 'Quiet';
  }, [audioState, localTracks]);

  return (
    <section
      aria-label="Listen Soundscapes"
      className="calm-fade-in flex flex-col gap-6 sm:gap-8 w-full max-w-4xl mx-auto px-4 sm:px-8 py-4 sm:py-6"
    >
      {/* Top SpeakerPill prompt */}
      <div className="flex items-center justify-between gap-4">
        <SpeakerPill
          text={LISTEN_PROMPT}
          label="Listen"
          accent="audio"
          size="md"
        />
        <span className="text-sm font-medium text-muted tabular-nums">
          Max {maxPercent}%
        </span>
      </div>

      {/* 4 Built-in Soundscape Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        {SOUNDSCAPES.map((scape) => {
          const isPlayingThis =
            audioState.activeKind === 'soundscape' &&
            audioState.activeSoundscape === scape.id;

          return (
            <CalmCard
              key={scape.id}
              accent="audio"
              elevated={isPlayingThis}
              padding="md"
              className="calm-transition flex items-center justify-between gap-4 min-h-[112px] md:min-h-[124px]"
              style={{
                backgroundColor: isPlayingThis
                  ? 'var(--surface-audio)'
                  : undefined,
                borderColor: isPlayingThis ? 'var(--accent-audio)' : undefined,
              }}
            >
              <button
                type="button"
                onClick={() => handleToggleSoundscape(scape.id, true)}
                aria-pressed={isPlayingThis}
                aria-label={`${isPlayingThis ? 'Pause' : 'Play'} ${scape.title}`}
                className="calm-press flex flex-1 items-center gap-4 text-left min-h-[72px] rounded-2xl"
              >
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-elevated border border-hairline">
                  <SoundscapeGlyph id={scape.id} />
                </span>
                <span className="flex flex-col gap-1 min-w-0">
                  <span className="font-display text-xl sm:text-2xl font-bold text-ink truncate">
                    {scape.title}
                  </span>
                  <span className="text-sm font-medium text-muted">
                    {isPlayingThis ? 'Playing' : 'Tap'}
                  </span>
                </span>
              </button>

              <CalmButton
                type="button"
                accent="audio"
                variant={isPlayingThis ? 'solid' : 'surface'}
                size="md"
                selected={isPlayingThis}
                onClick={() => handleToggleSoundscape(scape.id, false)}
                aria-label={`${isPlayingThis ? 'Pause' : 'Play'} ${scape.title}`}
                icon={
                  isPlayingThis ? (
                    <PauseCircleIcon size={34} />
                  ) : (
                    <PlayCircleIcon size={34} />
                  )
                }
                className="!rounded-full !min-h-[72px] !min-w-[72px] !px-0 shrink-0"
              />
            </CalmCard>
          );
        })}

        {/* Parent-added local audio tracks */}
        {localTracks.map((track) => {
          const isPlayingThis =
            audioState.activeKind === 'local' &&
            audioState.activeLocalTrackId === track.id;
          const isUnavailable = unavailableTrackId === track.id;

          return (
            <CalmCard
              key={track.id}
              accent="audio"
              elevated={isPlayingThis}
              padding="md"
              className="calm-transition flex items-center justify-between gap-4 min-h-[112px] md:min-h-[124px]"
              style={{
                backgroundColor: isPlayingThis
                  ? 'var(--surface-audio)'
                  : undefined,
                borderColor: isPlayingThis
                  ? 'var(--accent-audio)'
                  : isUnavailable
                    ? 'var(--accent-hint)'
                    : undefined,
              }}
            >
              <button
                type="button"
                onClick={() => {
                  void handleToggleLocalTrack(track, true);
                }}
                aria-pressed={isPlayingThis}
                aria-label={`${isPlayingThis ? 'Pause' : 'Play'} ${track.title}`}
                className="calm-press flex flex-1 items-center gap-4 text-left min-h-[72px] rounded-2xl min-w-0"
              >
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-elevated border border-hairline text-accent-audio">
                  <ListenIcon size={36} />
                </span>
                <span className="flex flex-col gap-1 min-w-0">
                  <span className="font-display text-xl sm:text-2xl font-bold text-ink truncate">
                    {track.title}
                  </span>
                  <span
                    className="text-sm font-medium"
                    style={{
                      color: isUnavailable
                        ? 'var(--accent-hint)'
                        : 'var(--text-muted)',
                    }}
                  >
                    {isUnavailable
                      ? 'Not ready'
                      : isPlayingThis
                        ? 'Playing'
                        : 'My Sound'}
                  </span>
                </span>
              </button>

              <CalmButton
                type="button"
                accent="audio"
                variant={isPlayingThis ? 'solid' : 'surface'}
                size="md"
                selected={isPlayingThis}
                hintGlow={isUnavailable}
                onClick={() => {
                  void handleToggleLocalTrack(track, false);
                }}
                aria-label={`${isPlayingThis ? 'Pause' : 'Play'} ${track.title}`}
                icon={
                  isPlayingThis ? (
                    <PauseCircleIcon size={34} />
                  ) : (
                    <PlayCircleIcon size={34} />
                  )
                }
                className="!rounded-full !min-h-[72px] !min-w-[72px] !px-0 shrink-0"
              />
            </CalmCard>
          );
        })}
      </div>

      {/* Bottom Now Playing + Breathing Bar + Soft Volume Slider */}
      <CalmCard
        accent="audio"
        elevated
        padding="md"
        className="flex flex-col gap-5 w-full"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <CalmButton
              type="button"
              accent="audio"
              variant={audioState.isPlaying ? 'solid' : 'surface'}
              size="md"
              onClick={handleMasterPlayPause}
              aria-label={audioState.isPlaying ? 'Pause sound' : 'Play sound'}
              icon={
                audioState.isPlaying ? (
                  <PauseCircleIcon size={36} />
                ) : (
                  <PlayCircleIcon size={36} />
                )
              }
              className="!rounded-full !min-h-[72px] !min-w-[72px] !px-0 shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-display text-xl sm:text-2xl font-bold text-ink truncate">
                {activeTitle}
              </span>
              <span className="text-sm font-medium text-muted">
                {audioState.isPlaying ? 'Listening' : 'Paused'}
              </span>
            </div>
          </div>

          <span className="font-display text-xl font-bold text-ink tabular-nums shrink-0">
            {currentPercent}%
          </span>
        </div>

        {/* Subtle 4s calm breathing bar (static when paused or reduced motion) */}
        <div
          aria-hidden="true"
          className="h-3 w-full rounded-full bg-app border border-hairline overflow-hidden"
        >
          <div
            className={`h-full rounded-full bg-accent-audio calm-transition ${
              audioState.isPlaying
                ? 'w-full calm-breathe'
                : 'w-1/3 opacity-25'
            }`}
          />
        </div>

        {/* Tactile volume slider clamped gently to volumeCeiling */}
        <div className="flex items-center gap-3 sm:gap-4">
          <CalmButton
            type="button"
            accent="audio"
            variant="surface"
            size="md"
            label="-"
            onClick={() => applyVolumePercent(currentPercent - 10)}
            disabled={currentPercent <= 0}
            aria-label="Softer volume"
            className="!min-h-[72px] !min-w-[72px] !px-0 text-2xl font-display font-bold shrink-0"
          />

          <div className="flex flex-1 items-center gap-3 px-2">
            <VolumeIcon size={26} className="text-accent-audio shrink-0" />
            <input
              type="range"
              min={0}
              max={maxPercent}
              step={1}
              value={currentPercent}
              onChange={(event) =>
                applyVolumePercent(Number(event.target.value))
              }
              aria-label="Sound volume"
              aria-valuemin={0}
              aria-valuemax={maxPercent}
              aria-valuenow={currentPercent}
              className="w-full h-12 cursor-pointer accent-accent-audio"
            />
          </div>

          <CalmButton
            type="button"
            accent="audio"
            variant="surface"
            size="md"
            label="+"
            onClick={() => applyVolumePercent(currentPercent + 10)}
            disabled={currentPercent >= maxPercent}
            aria-label="Louder volume"
            className="!min-h-[72px] !min-w-[72px] !px-0 text-2xl font-display font-bold shrink-0"
          />
        </div>
      </CalmCard>
    </section>
  );
}
