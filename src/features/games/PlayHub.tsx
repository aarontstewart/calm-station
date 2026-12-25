import { useCallback, useEffect, useState } from 'react';
import { CalmButton, LaneTile, SpeakerPill } from '../../components/ui';
import {
  DrumIcon,
  HomeArrowIcon,
  PatternIcon,
  SoundBlendIcon,
  TenFrameIcon,
} from '../../components/icons';
import { playTap } from '../../lib/calmAudio';
import { stopSpeaking } from '../../lib/voice';
import { RobotTalkGame } from './RobotTalkGame';
import { SyllableDrumGame } from './SyllableDrumGame';
import { TenFrameGame } from './TenFrameGame';
import { PatternDetectiveGame } from './PatternDetectiveGame';

export type PlayGameId = 'sound-blend' | 'drum-beats' | 'ten-frame' | 'patterns';

export interface PlayHubProps {
  onSubScreenChange?: (inGame: boolean) => void;
}

const GAME_TITLES: Record<PlayGameId, string> = {
  'sound-blend': 'Sound Blend',
  'drum-beats': 'Drum Beats',
  'ten-frame': 'Ten Frame',
  patterns: 'Patterns',
};

export function PlayHub({ onSubScreenChange }: PlayHubProps) {
  const [activeGame, setActiveGame] = useState<PlayGameId | null>(null);

  useEffect(() => {
    onSubScreenChange?.(activeGame !== null);
  }, [activeGame, onSubScreenChange]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      onSubScreenChange?.(false);
    };
  }, [onSubScreenChange]);

  const handleOpenGame = useCallback((gameId: PlayGameId) => {
    playTap();
    stopSpeaking();
    setActiveGame(gameId);
  }, []);

  const handleBackToGames = useCallback(() => {
    stopSpeaking();
    setActiveGame(null);
  }, []);

  if (activeGame !== null) {
    return (
      <section
        aria-label={GAME_TITLES[activeGame]}
        className="mx-auto flex w-full max-w-3xl flex-col gap-5 pb-6"
      >
        <div className="flex items-center justify-between gap-3 px-2">
          <CalmButton
            accent="play"
            variant="surface"
            size="md"
            label="Games"
            icon={<HomeArrowIcon size={22} />}
            onClick={handleBackToGames}
          />
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
            {GAME_TITLES[activeGame]}
          </h2>
          <div className="w-4 sm:w-16" aria-hidden="true" />
        </div>

        {activeGame === 'sound-blend' && <RobotTalkGame />}
        {activeGame === 'drum-beats' && <SyllableDrumGame />}
        {activeGame === 'ten-frame' && <TenFrameGame />}
        {activeGame === 'patterns' && <PatternDetectiveGame />}
      </section>
    );
  }

  return (
    <section
      aria-label="Play games"
      className="mx-auto flex w-full max-w-2xl flex-col items-center gap-7 px-2 py-3 calm-fade-in"
    >
      <SpeakerPill
        text="Pick a game to play."
        label="Pick a Game"
        accent="play"
        size="lg"
      />

      <div className="grid w-full grid-cols-2 gap-4 sm:gap-6">
        <LaneTile
          label="Sound Blend"
          accent="play"
          icon={<SoundBlendIcon size={54} />}
          onClick={() => handleOpenGame('sound-blend')}
          ariaLabel="Play Sound Blend"
        />
        <LaneTile
          label="Drum Beats"
          accent="play"
          icon={<DrumIcon size={54} />}
          onClick={() => handleOpenGame('drum-beats')}
          ariaLabel="Play Drum Beats"
        />
        <LaneTile
          label="Ten Frame"
          accent="play"
          icon={<TenFrameIcon size={54} />}
          onClick={() => handleOpenGame('ten-frame')}
          ariaLabel="Play Ten Frame"
        />
        <LaneTile
          label="Patterns"
          accent="play"
          icon={<PatternIcon size={54} />}
          onClick={() => handleOpenGame('patterns')}
          ariaLabel="Play Patterns"
        />
      </div>
    </section>
  );
}
