import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BreakMoonIcon,
  BuddyIcon,
  CheckCircleIcon,
  HeadphonesIcon,
  ListenIcon,
  PlayIcon,
  VolumeIcon,
  WatchIcon,
} from '../../components/icons';
import {
  CalmButton,
  CalmCard,
  LaneTile,
  SpeakerPill,
  VisualTimerBar,
} from '../../components/ui';
import { playWrapUp } from '../../lib/calmAudio';
import { speak, stopSpeaking } from '../../lib/voice';
import type {
  AccentKey,
  KidLaneId,
  SoundscapeId,
  VisibleLanesMap,
} from '../../types/app';

export interface HomeScreenProps {
  visibleLanes: VisibleLanesMap;
  headphonesOn: boolean;
  onToggleHeadphones: () => void;
  onSelectLane: (lane: KidLaneId) => void;
  activeSoundscape: SoundscapeId | null;
  onStopAllMedia: () => void;
}

interface LaneDefinition {
  id: KidLaneId;
  label: string;
  spokenLabel: string;
  accent: AccentKey;
  renderIcon: () => React.ReactNode;
}

const LANE_DEFINITIONS: LaneDefinition[] = [
  {
    id: 'listen',
    label: 'Listen',
    spokenLabel: 'Listen',
    accent: 'audio',
    renderIcon: () => <ListenIcon size={56} />,
  },
  {
    id: 'watch',
    label: 'Watch',
    spokenLabel: 'Watch',
    accent: 'video',
    renderIcon: () => <WatchIcon size={56} />,
  },
  {
    id: 'buddy',
    label: 'AI Buddy',
    spokenLabel: 'Buddy',
    accent: 'buddy',
    renderIcon: () => <BuddyIcon size={56} />,
  },
  {
    id: 'play',
    label: 'Play',
    spokenLabel: 'Play',
    accent: 'play',
    renderIcon: () => <PlayIcon size={56} />,
  },
];

const BREAK_DURATION_MS = 18_000;
const BREAK_TICK_MS = 250;
const BREAK_PROMPT =
  'Nice job. Take a slow breath. All done when you are ready.';

function buildWelcomeSpeech(lanes: LaneDefinition[]): string {
  if (lanes.length === 4) {
    return 'Welcome to Calm Station. Pick Listen, Watch, Buddy, or Play.';
  }
  if (lanes.length === 0) {
    return 'Welcome to Calm Station. Time for a quiet break.';
  }
  if (lanes.length === 1) {
    return `Welcome to Calm Station. Pick ${lanes[0].spokenLabel}.`;
  }
  const leading = lanes
    .slice(0, -1)
    .map((lane) => lane.spokenLabel)
    .join(', ');
  const last = lanes[lanes.length - 1].spokenLabel;
  return `Welcome to Calm Station. Pick ${leading}, or ${last}.`;
}

function isOutsideRect(
  clientX: number,
  clientY: number,
  rect: DOMRect
): boolean {
  return (
    clientX < rect.left ||
    clientX > rect.right ||
    clientY < rect.top ||
    clientY > rect.bottom
  );
}

export function HomeScreen({
  visibleLanes,
  headphonesOn,
  onToggleHeadphones,
  onSelectLane,
  activeSoundscape,
  onStopAllMedia,
}: HomeScreenProps) {
  const [breakOpen, setBreakOpen] = useState(false);
  const [breakFinished, setBreakFinished] = useState(false);
  const [breakProgress, setBreakProgress] = useState(1);

  const breakDialogRef = useRef<HTMLDialogElement | null>(null);
  const pointerDownOutsideRef = useRef(false);

  const enabledLanes = useMemo(
    () => LANE_DEFINITIONS.filter((lane) => visibleLanes[lane.id]),
    [visibleLanes]
  );

  const welcomePrompt = useMemo(
    () => buildWelcomeSpeech(enabledLanes),
    [enabledLanes]
  );

  useEffect(() => {
    const dialog = breakDialogRef.current;
    if (!dialog) return;

    if (breakOpen && !dialog.open) {
      dialog.showModal();
    } else if (!breakOpen && dialog.open) {
      dialog.close();
    }
  }, [breakOpen]);

  useEffect(() => {
    if (!breakOpen || breakFinished) return;

    const startedAt = Date.now();
    const timerId = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, 1 - elapsed / BREAK_DURATION_MS);
      setBreakProgress(remaining);
      if (remaining <= 0) {
        window.clearInterval(timerId);
      }
    }, BREAK_TICK_MS);

    return () => {
      window.clearInterval(timerId);
    };
  }, [breakOpen, breakFinished]);

  const handleToggleHeadphones = useCallback(() => {
    onToggleHeadphones();
    speak('Headphones ready');
  }, [onToggleHeadphones]);

  const handleOpenBreak = useCallback(() => {
    setBreakFinished(false);
    setBreakProgress(1);
    setBreakOpen(true);
    playWrapUp();
    speak(BREAK_PROMPT);
  }, []);

  const handleCloseBreak = useCallback(() => {
    stopSpeaking();
    setBreakOpen(false);
    setBreakFinished(false);
  }, []);

  const handleConfirmAllDone = useCallback(() => {
    onStopAllMedia();
    playWrapUp();
    speak('All done. Nice job.');
    setBreakFinished(true);
  }, [onStopAllMedia]);

  const handleDialogPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDialogElement>) => {
      const dialog = breakDialogRef.current;
      if (!dialog) return;
      const rect = dialog.getBoundingClientRect();
      pointerDownOutsideRef.current = isOutsideRect(
        event.clientX,
        event.clientY,
        rect
      );
    },
    []
  );

  const handleDialogPointerUp = useCallback(
    (event: React.PointerEvent<HTMLDialogElement>) => {
      const dialog = breakDialogRef.current;
      if (!dialog) return;
      const rect = dialog.getBoundingClientRect();
      const releasedOutside = isOutsideRect(event.clientX, event.clientY, rect);
      if (pointerDownOutsideRef.current && releasedOutside) {
        handleCloseBreak();
      }
      pointerDownOutsideRef.current = false;
    },
    [handleCloseBreak]
  );

  const gridClassName = useMemo(() => {
    if (enabledLanes.length === 1) {
      return 'grid grid-cols-1 gap-5 sm:gap-7 w-full max-w-md mx-auto';
    }
    if (enabledLanes.length === 2) {
      return 'grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-7 w-full max-w-2xl mx-auto';
    }
    return 'grid grid-cols-2 gap-5 sm:gap-7 w-full max-w-3xl mx-auto';
  }, [enabledLanes.length]);

  return (
    <section
      data-headphones={headphonesOn ? 'on' : 'off'}
      aria-label="Calm Station Home"
      className="calm-fade-in flex flex-col items-center justify-between gap-7 sm:gap-9 w-full max-w-4xl mx-auto px-4 sm:px-8 py-4 sm:py-6 min-h-[calc(100dvh-6.5rem)]"
    >
      {/* Top calm utility row: SpeakerPill + optional Headphones welcome strip */}
      <div
        className={`calm-transition flex flex-wrap items-center justify-center gap-4 w-full ${
          headphonesOn ? 'opacity-80' : 'opacity-100'
        }`}
      >
        <SpeakerPill
          text={welcomePrompt}
          label="Listen"
          accent="calm"
          size="md"
        />

        {!headphonesOn && (
          <CalmButton
            type="button"
            accent="calm"
            variant="surface"
            size="md"
            icon={<HeadphonesIcon size={28} />}
            label="Headphones?"
            onClick={handleToggleHeadphones}
            aria-label="Turn on headphones mode"
          />
        )}
      </div>

      {/* Main spacious 2x2 lane hub */}
      <div className="flex-1 flex items-center justify-center w-full py-2">
        {enabledLanes.length > 0 ? (
          <div className={gridClassName}>
            {enabledLanes.map((lane, index) => {
              const isCenteredThird =
                enabledLanes.length === 3 && index === 2;
              const isListenActive =
                lane.id === 'listen' && activeSoundscape !== null;

              const badge = isListenActive ? (
                <span
                  aria-label="Sound playing"
                  className="inline-flex items-center gap-1.5 rounded-full bg-elevated border border-hairline px-3 py-1 text-xs font-medium text-ink"
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2 rounded-full bg-accent-audio calm-breathe"
                  />
                  <VolumeIcon size={16} />
                  <span>On</span>
                </span>
              ) : undefined;

              return (
                <div
                  key={lane.id}
                  className={
                    isCenteredThird
                      ? 'col-span-2 max-w-[calc(50%-0.625rem)] sm:max-w-[calc(50%-0.875rem)] w-full mx-auto'
                      : 'w-full'
                  }
                >
                  <LaneTile
                    label={lane.label}
                    accent={lane.accent}
                    icon={lane.renderIcon()}
                    onClick={() => onSelectLane(lane.id)}
                    badge={badge}
                    ariaLabel={lane.label}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <CalmCard
            accent="calm"
            padding="lg"
            className="flex flex-col items-center gap-5 text-center max-w-md w-full"
          >
            <BreakMoonIcon size={56} className="text-accent-calm" />
            <h2 className="font-display text-2xl font-bold text-ink">
              Quiet Time
            </h2>
            <CalmButton
              type="button"
              accent="calm"
              variant="solid"
              size="lg"
              icon={<BreakMoonIcon size={28} />}
              label="Break"
              onClick={handleOpenBreak}
            />
          </CalmCard>
        )}
      </div>

      {/* Soft Break / All Done transition ritual footer */}
      <div
        className={`calm-transition flex flex-wrap items-center justify-center gap-4 w-full pb-2 ${
          headphonesOn ? 'opacity-80' : 'opacity-100'
        }`}
      >
        <CalmButton
          type="button"
          accent="calm"
          variant="surface"
          size="md"
          icon={<BreakMoonIcon size={28} />}
          label="Break"
          onClick={handleOpenBreak}
          aria-label="Take a calm break"
        />

        {activeSoundscape !== null && (
          <CalmButton
            type="button"
            accent="audio"
            variant="subtle"
            size="md"
            icon={<VolumeIcon size={24} />}
            label="Quiet"
            onClick={onStopAllMedia}
            aria-label="Stop sound"
          />
        )}
      </div>

      {/* Native <dialog> Break / All Done transition ritual */}
      <dialog
        ref={breakDialogRef}
        aria-labelledby="break-ritual-title"
        onCancel={(event) => {
          event.preventDefault();
          handleCloseBreak();
        }}
        onPointerDown={handleDialogPointerDown}
        onPointerUp={handleDialogPointerUp}
        className="w-[min(92vw,30rem)] p-6 sm:p-8"
      >
        {!breakFinished ? (
          <div className="flex flex-col items-center gap-6 text-center">
            <div
              className="flex h-20 w-20 items-center justify-center rounded-3xl border border-hairline"
              style={{ backgroundColor: 'var(--surface-calm)' }}
            >
              <BreakMoonIcon size={44} className="text-accent-calm" />
            </div>

            <h2
              id="break-ritual-title"
              className="font-display text-2xl sm:text-3xl font-bold text-ink"
            >
              Slow Breath
            </h2>

            <div className="w-full px-2">
              <VisualTimerBar
                progress={breakProgress}
                variant="dots"
                dotCount={6}
                accent="calm"
                label="Break breath timer"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <SpeakerPill
                text={BREAK_PROMPT}
                label="Listen"
                accent="calm"
                size="md"
              />
              <CalmButton
                type="button"
                accent="calm"
                variant="subtle"
                size="md"
                icon={<VolumeIcon size={24} />}
                label="Chime"
                onClick={() => playWrapUp()}
                aria-label="Play gentle chime"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 w-full pt-2">
              <CalmButton
                type="button"
                variant="surface"
                size="lg"
                label="Stay"
                onClick={handleCloseBreak}
                className="w-full"
              />
              <CalmButton
                type="button"
                accent="calm"
                variant="solid"
                size="lg"
                icon={<CheckCircleIcon size={28} />}
                label="All Done"
                onClick={handleConfirmAllDone}
                className="w-full"
              />
            </div>
          </div>
        ) : (
          <div className="calm-fade-in flex flex-col items-center gap-6 text-center py-2">
            <div
              className="flex h-24 w-24 items-center justify-center rounded-3xl border border-hairline"
              style={{ backgroundColor: 'var(--surface-calm)' }}
            >
              <CheckCircleIcon size={56} className="text-accent-calm" />
            </div>

            <h2
              id="break-ritual-title"
              className="font-display text-3xl font-bold text-ink"
            >
              All Done
            </h2>

            <SpeakerPill
              text="All done. Nice job."
              label="Listen"
              accent="calm"
              size="md"
            />

            <CalmButton
              type="button"
              accent="calm"
              variant="solid"
              size="lg"
              label="Ready"
              onClick={handleCloseBreak}
              className="w-full max-w-xs"
            />
          </div>
        )}
      </dialog>
    </section>
  );
}
