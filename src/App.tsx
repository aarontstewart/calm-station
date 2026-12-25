import { useCallback, useEffect, useState } from 'react';
import { FeelingSheet, PinGateModal, TopBar } from './components/ui';
import { BuddyScreen } from './features/buddy';
import { PlayHub } from './features/games';
import { HomeScreen } from './features/home';
import { ListenScreen, WatchScreen } from './features/media';
import { ParentZone } from './features/parent';
import { clearAllAudioBlobs } from './lib/audioStore';
import {
  getAudioState,
  setVolumeCeiling,
  stopAllMedia,
  subscribeAudioState,
} from './lib/calmAudio';
import {
  DEFAULT_SETTINGS,
  addResetLog,
  applyThemeToDocument,
  clearAllLocalData,
  loadResetLogs,
  loadSettings,
  saveSettings,
} from './lib/storage';
import {
  setNeuralVoice,
  setPreferredBrowserVoice,
  setTooLoudPace,
  setVoiceRate,
  stopSpeaking,
} from './lib/voice';
import type {
  FeelingId,
  KidLaneId,
  LaneId,
  ParentSettings,
  ResetLogEntry,
  SoundscapeId,
} from './types/app';

function createFreshDefaultSettings(): ParentSettings {
  return {
    ...DEFAULT_SETTINGS,
    visibleLanes: { ...DEFAULT_SETTINGS.visibleLanes },
    topics: DEFAULT_SETTINGS.topics.map((topic) => ({ ...topic })),
    curatedVideos: DEFAULT_SETTINGS.curatedVideos.map((video) => ({
      ...video,
    })),
    localAudioTracks: [],
  };
}

export default function App() {
  const [settings, setSettings] = useState<ParentSettings>(() =>
    loadSettings()
  );
  const [resetLogs, setResetLogs] = useState<ResetLogEntry[]>(() =>
    loadResetLogs()
  );
  const [activeLane, setActiveLane] = useState<LaneId>('home');
  const [headphonesOn, setHeadphonesOn] = useState<boolean>(false);
  const [currentFeeling, setCurrentFeeling] = useState<FeelingId | null>(null);
  const [feelingSheetOpen, setFeelingSheetOpen] = useState<boolean>(false);
  const [pinGateOpen, setPinGateOpen] = useState<boolean>(false);
  const [activeSoundscape, setActiveSoundscape] = useState<SoundscapeId | null>(
    () => getAudioState().activeSoundscape
  );

  // Sync theme, master volume ceiling, and calm voice preferences with settings
  useEffect(() => {
    applyThemeToDocument(settings.theme);
    setVolumeCeiling(settings.volumeCeiling);
    setVoiceRate(settings.voiceRate);
    setNeuralVoice(settings.neuralVoice ?? 'Sulafat');
    setPreferredBrowserVoice(settings.preferredBrowserVoice ?? '');
  }, [
    settings.theme,
    settings.volumeCeiling,
    settings.voiceRate,
    settings.neuralVoice,
    settings.preferredBrowserVoice,
  ]);

  // Sync slower voice pace when "Too Loud" feeling is active
  useEffect(() => {
    setTooLoudPace(currentFeeling === 'too-loud');
  }, [currentFeeling]);

  // Subscribe to Web Audio engine state for active soundscape badge
  useEffect(() => {
    setActiveSoundscape(getAudioState().activeSoundscape);
    return subscribeAudioState((state) => {
      setActiveSoundscape(state.activeSoundscape);
    });
  }, []);

  const navigateToLane = useCallback((lane: LaneId) => {
    stopSpeaking();
    setActiveLane(lane);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleGoHome = useCallback(() => {
    navigateToLane('home');
  }, [navigateToLane]);

  const handleSelectKidLane = useCallback(
    (lane: KidLaneId) => {
      navigateToLane(lane);
    },
    [navigateToLane]
  );

  const handleToggleHeadphones = useCallback(() => {
    setHeadphonesOn((prev) => !prev);
  }, []);

  const handleOpenFeelingSheet = useCallback(() => {
    setFeelingSheetOpen(true);
  }, []);

  const handleSelectFeeling = useCallback((feeling: FeelingId) => {
    setCurrentFeeling(feeling);
    setFeelingSheetOpen(false);
  }, []);

  const handleUnlockParentTrigger = useCallback(() => {
    if (activeLane === 'parent') return;
    setPinGateOpen(true);
  }, [activeLane]);

  const handlePinSuccess = useCallback(() => {
    setPinGateOpen(false);
    navigateToLane('parent');
  }, [navigateToLane]);

  const handleUpdateSettings = useCallback((next: ParentSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const handleAddResetLog = useCallback(
    (entry: Omit<ResetLogEntry, 'id' | 'timestamp'>) => {
      const updated = addResetLog(entry);
      setResetLogs(updated);
    },
    []
  );

  const handleStopAllMedia = useCallback(() => {
    stopAllMedia();
  }, []);

  const handleDeleteAllData = useCallback(async () => {
    stopAllMedia();
    stopSpeaking();
    await clearAllAudioBlobs();
    await clearAllLocalData();

    const freshDefaults = createFreshDefaultSettings();
    setSettings(freshDefaults);
    setResetLogs([]);
    setHeadphonesOn(false);
    setCurrentFeeling(null);
  }, []);

  return (
    <div
      data-headphones={headphonesOn ? 'on' : 'off'}
      className="min-h-dvh flex flex-col bg-app text-ink calm-transition"
      style={
        headphonesOn
          ? {
              boxShadow: 'inset 0 0 0 3px var(--surface-calm)',
            }
          : undefined
      }
    >
      {/* Top navigation chrome — excluded from Playbook print */}
      <div
        className={`no-print w-full calm-transition ${
          headphonesOn ? 'opacity-85' : 'opacity-100'
        }`}
      >
        <TopBar
          activeLane={activeLane}
          headphonesOn={headphonesOn}
          currentFeeling={currentFeeling}
          onGoHome={handleGoHome}
          onToggleHeadphones={handleToggleHeadphones}
          onOpenFeelingSheet={handleOpenFeelingSheet}
          onUnlockParentTrigger={handleUnlockParentTrigger}
        />
      </div>

      {/* Main lane content — ParentZone manages its own .no-print & .print-only sheet */}
      <main
        className={`flex-1 w-full flex flex-col ${
          activeLane === 'parent' ? '' : 'no-print'
        }`}
      >
        {activeLane === 'home' && (
          <HomeScreen
            visibleLanes={settings.visibleLanes}
            headphonesOn={headphonesOn}
            onToggleHeadphones={handleToggleHeadphones}
            onSelectLane={handleSelectKidLane}
            activeSoundscape={activeSoundscape}
            onStopAllMedia={handleStopAllMedia}
          />
        )}

        {activeLane === 'listen' && (
          <ListenScreen
            localTracks={settings.localAudioTracks}
            volumeCeiling={settings.volumeCeiling}
          />
        )}

        {activeLane === 'watch' && (
          <WatchScreen
            videos={settings.curatedVideos}
            onGoHome={handleGoHome}
          />
        )}

        {activeLane === 'buddy' && (
          <BuddyScreen
            topics={settings.topics}
            aiProxyUrl={settings.aiProxyUrl}
            defaultTooLoud={currentFeeling === 'too-loud'}
            onGoHome={handleGoHome}
          />
        )}

        {activeLane === 'play' && <PlayHub />}

        {activeLane === 'parent' && (
          <ParentZone
            settings={settings}
            resetLogs={resetLogs}
            onUpdateSettings={handleUpdateSettings}
            onAddResetLog={handleAddResetLog}
            onDeleteAllData={handleDeleteAllData}
            onExitParentZone={handleGoHome}
          />
        )}
      </main>

      {/* Native top-layer modal dialogs (excluded from print) */}
      <div className="no-print">
        <FeelingSheet
          open={feelingSheetOpen}
          currentFeeling={currentFeeling}
          onSelect={handleSelectFeeling}
          onClose={() => setFeelingSheetOpen(false)}
        />

        <PinGateModal
          open={pinGateOpen}
          expectedPin={settings.pin}
          onSuccess={handlePinSuccess}
          onClose={() => setPinGateOpen(false)}
        />
      </div>
    </div>
  );
}
