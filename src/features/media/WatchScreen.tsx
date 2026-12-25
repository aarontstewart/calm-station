import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalmSceneryArt,
  CheckCircleIcon,
  HomeArrowIcon,
  PauseCircleIcon,
  PlayCircleIcon,
  VolumeIcon,
  WatchIcon,
} from '../../components/icons';
import { CalmButton, CalmCard, SpeakerPill } from '../../components/ui';
import {
  playTap,
  playWrapUp,
  startSoundscape,
  stopSoundscape,
} from '../../lib/calmAudio';
import { toSafeYouTubeEmbedUrl } from '../../lib/storage';
import { speak, stopSpeaking } from '../../lib/voice';
import type { CuratedVideo, ScenerySceneId } from '../../types/app';

export interface WatchScreenProps {
  videos: CuratedVideo[];
  onGoHome: () => void;
}

type WatchViewState = 'shelf' | 'player' | 'done';

const WATCH_SHELF_PROMPT = 'Tap a calm video to watch.';

function resolveSceneryId(video: CuratedVideo): ScenerySceneId {
  if (
    video.sceneryId === 'slow-clouds' ||
    video.sceneryId === 'gentle-ocean' ||
    video.sceneryId === 'cabin-dusk'
  ) {
    return video.sceneryId;
  }
  return 'slow-clouds';
}

export function WatchScreen({ videos, onGoHome }: WatchScreenProps) {
  const [view, setView] = useState<WatchViewState>('shelf');
  const [selectedVideo, setSelectedVideo] = useState<CuratedVideo | null>(null);
  const [sceneryPlaying, setSceneryPlaying] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Track whether WatchScreen itself started a paired soundscape so we only stop what we started
  const startedPairedSoundRef = useRef(false);

  const stopOwnPairedSound = useCallback(() => {
    if (startedPairedSoundRef.current) {
      stopSoundscape();
      startedPairedSoundRef.current = false;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopOwnPairedSound();
      stopSpeaking();
    };
  }, [stopOwnPairedSound]);

  const handleSelectVideo = useCallback(
    (video: CuratedVideo) => {
      playTap();
      stopOwnPairedSound();
      setSelectedVideo(video);
      setSceneryPlaying(false);
      setSoundEnabled(Boolean(video.pairedSoundscape));
      setView('player');
    },
    [stopOwnPairedSound]
  );

  const handleToggleSceneryPlay = useCallback(() => {
    if (!selectedVideo || selectedVideo.kind !== 'scenery') return;

    if (sceneryPlaying) {
      setSceneryPlaying(false);
      stopOwnPairedSound();
      return;
    }

    setSceneryPlaying(true);
    if (soundEnabled && selectedVideo.pairedSoundscape) {
      startSoundscape(selectedVideo.pairedSoundscape);
      startedPairedSoundRef.current = true;
    }
  }, [sceneryPlaying, selectedVideo, soundEnabled, stopOwnPairedSound]);

  const handleTogglePairedSound = useCallback(() => {
    if (!selectedVideo || !selectedVideo.pairedSoundscape) return;

    const nextEnabled = !soundEnabled;
    setSoundEnabled(nextEnabled);

    if (!nextEnabled) {
      stopOwnPairedSound();
    } else if (sceneryPlaying) {
      startSoundscape(selectedVideo.pairedSoundscape);
      startedPairedSoundRef.current = true;
    }
  }, [sceneryPlaying, selectedVideo, soundEnabled, stopOwnPairedSound]);

  const handleAllDone = useCallback(() => {
    stopOwnPairedSound();
    setSceneryPlaying(false);
    setView('done');
    playWrapUp();
    speak('All done.');
  }, [stopOwnPairedSound]);

  const handlePickAnother = useCallback(() => {
    stopOwnPairedSound();
    setSceneryPlaying(false);
    setSelectedVideo(null);
    setView('shelf');
  }, [stopOwnPairedSound]);

  const safeYouTubeUrl = useMemo(() => {
    if (!selectedVideo || selectedVideo.kind !== 'youtube') return null;
    return (
      toSafeYouTubeEmbedUrl(selectedVideo.embedUrl ?? '') ??
      toSafeYouTubeEmbedUrl(selectedVideo.sourceUrl ?? '')
    );
  }, [selectedVideo]);

  // 1) Calm End Screen — zero recommendations, zero surprise next video
  if (view === 'done') {
    return (
      <section
        aria-label="All Done Watching"
        className="calm-fade-in flex flex-col items-center justify-center w-full max-w-3xl mx-auto px-4 sm:px-8 py-8 min-h-[calc(100dvh-7rem)]"
      >
        <CalmCard
          accent="calm"
          padding="lg"
          className="flex flex-col items-center gap-7 text-center w-full max-w-xl"
        >
          <div
            className="flex h-24 w-24 items-center justify-center rounded-3xl border border-hairline"
            style={{ backgroundColor: 'var(--surface-calm)' }}
          >
            <CheckCircleIcon size={60} className="text-accent-calm" />
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink">
            All Done
          </h2>

          <SpeakerPill
            text="All done watching. Tap Home or Pick Another."
            label="Listen"
            accent="calm"
            size="md"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full pt-2">
            <CalmButton
              type="button"
              accent="calm"
              variant="solid"
              size="xl"
              icon={<HomeArrowIcon size={28} />}
              label="Home"
              onClick={onGoHome}
              className="w-full"
            />
            <CalmButton
              type="button"
              accent="video"
              variant="surface"
              size="xl"
              icon={<WatchIcon size={28} />}
              label="Pick Another"
              onClick={handlePickAnother}
              className="w-full"
            />
          </div>
        </CalmCard>
      </section>
    );
  }

  // 2) Active Video Player Stage (Built-in Scenery OR Whitelisted YouTube)
  if (view === 'player' && selectedVideo) {
    const isScenery = selectedVideo.kind === 'scenery';
    const playerPrompt = isScenery
      ? `${selectedVideo.title}. Tap Play to watch, or All Done.`
      : `${selectedVideo.title}. Tap All Done when finished.`;

    return (
      <section
        aria-label={selectedVideo.title}
        className="calm-fade-in flex flex-col gap-6 w-full max-w-4xl mx-auto px-4 sm:px-8 py-4 sm:py-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink truncate">
              {selectedVideo.title}
            </h2>
          </div>

          <SpeakerPill
            text={playerPrompt}
            label="Listen"
            accent="video"
            size="md"
          />
        </div>

        {/* Stage viewport */}
        <CalmCard accent="video" padding="none" className="overflow-hidden w-full">
          {isScenery ? (
            <div className="relative aspect-video w-full bg-elevated overflow-hidden">
              <CalmSceneryArt
                scene={resolveSceneryId(selectedVideo)}
                playing={sceneryPlaying}
                className="w-full h-full block"
              />
            </div>
          ) : safeYouTubeUrl ? (
            <div className="relative aspect-video w-full bg-elevated overflow-hidden">
              <iframe
                src={safeYouTubeUrl}
                title={selectedVideo.title}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="encrypted-media; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 aspect-video w-full p-8 text-center">
              <WatchIcon size={56} className="text-accent-video" />
              <p className="font-display text-xl font-bold text-ink">
                Video Not Ready
              </p>
            </div>
          )}
        </CalmCard>

        {/* Controls row */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
          {isScenery && (
            <CalmButton
              type="button"
              accent="video"
              variant="solid"
              size="lg"
              icon={
                sceneryPlaying ? (
                  <PauseCircleIcon size={32} />
                ) : (
                  <PlayCircleIcon size={32} />
                )
              }
              label={sceneryPlaying ? 'Pause' : 'Play'}
              onClick={handleToggleSceneryPlay}
              className="min-w-[160px]"
            />
          )}

          {isScenery && selectedVideo.pairedSoundscape && (
            <CalmButton
              type="button"
              accent="audio"
              variant="surface"
              size="lg"
              selected={soundEnabled}
              icon={<VolumeIcon size={28} />}
              label={soundEnabled ? 'Sound On' : 'Sound Off'}
              onClick={handleTogglePairedSound}
              aria-pressed={soundEnabled}
              className="min-w-[160px]"
            />
          )}

          <CalmButton
            type="button"
            accent="calm"
            variant="solid"
            size="lg"
            icon={<CheckCircleIcon size={28} />}
            label="All Done"
            onClick={handleAllDone}
            className="min-w-[176px]"
          />
        </div>
      </section>
    );
  }

  // 3) Curated Safe Video Shelf
  return (
    <section
      aria-label="Watch Safe Videos"
      className="calm-fade-in flex flex-col gap-6 sm:gap-8 w-full max-w-4xl mx-auto px-4 sm:px-8 py-4 sm:py-6"
    >
      <div className="flex items-center justify-between gap-4">
        <SpeakerPill
          text={WATCH_SHELF_PROMPT}
          label="Listen"
          accent="video"
          size="md"
        />
      </div>

      {videos.length === 0 ? (
        <CalmCard
          accent="video"
          padding="lg"
          className="flex flex-col items-center gap-6 text-center max-w-md mx-auto w-full my-8"
        >
          <WatchIcon size={56} className="text-accent-video" />
          <h2 className="font-display text-2xl font-bold text-ink">
            No Videos
          </h2>
          <CalmButton
            type="button"
            accent="calm"
            variant="solid"
            size="lg"
            icon={<HomeArrowIcon size={26} />}
            label="Home"
            onClick={onGoHome}
          />
        </CalmCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => {
            const isScenery = video.kind === 'scenery';

            return (
              <button
                key={video.id}
                type="button"
                onClick={() => handleSelectVideo(video)}
                aria-label={`Watch ${video.title}`}
                className="calm-press calm-transition group flex flex-col overflow-hidden rounded-3xl bg-card border border-hairline border-b-4 border-b-lip-video text-left min-h-[180px]"
              >
                {/* Calm matte preview art */}
                <div className="relative aspect-[16/10] w-full bg-elevated border-b border-hairline overflow-hidden flex items-center justify-center">
                  {isScenery ? (
                    <CalmSceneryArt
                      scene={resolveSceneryId(video)}
                      playing={false}
                      className="w-full h-full block"
                    />
                  ) : (
                    <div
                      className="flex flex-col items-center justify-center gap-3 w-full h-full p-4"
                      style={{ backgroundColor: 'var(--surface-video)' }}
                    >
                      <WatchIcon size={52} className="text-accent-video" />
                    </div>
                  )}

                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 right-3 flex h-12 w-12 items-center justify-center rounded-full bg-card/90 border border-hairline text-accent-video"
                  >
                    <PlayCircleIcon size={28} />
                  </span>
                </div>

                {/* Short calm title */}
                <div className="flex items-center justify-between gap-3 px-5 py-4 min-h-[72px]">
                  <span className="font-display text-xl font-bold text-ink truncate">
                    {video.title}
                  </span>
                  <span className="text-xs font-medium text-muted shrink-0">
                    {isScenery ? 'Calm' : 'Video'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
