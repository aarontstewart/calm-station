import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  CheckCircleIcon,
  HomeArrowIcon,
  PlusIcon,
  PrintIcon,
  TopicIcon,
  TrashIcon,
  UploadIcon,
  VolumeIcon,
} from '../../components/icons';
import { CalmButton, CalmCard, SoftToggle } from '../../components/ui';
import { deleteAudioBlob, saveAudioBlob } from '../../lib/audioStore';
import { playTap, setVolumeCeiling } from '../../lib/calmAudio';
import { extractYouTubeVideoId, toSafeYouTubeEmbedUrl } from '../../lib/storage';
import {
  NEURAL_VOICE_OPTIONS,
  getVoiceEngineStatus,
  listRankedBrowserVoices,
  setNeuralVoice,
  setPreferredBrowserVoice,
  setVoiceRate,
  speak,
  subscribeVoiceStatus,
} from '../../lib/voice';
import type { RankedBrowserVoice, VoiceEngineStatus } from '../../lib/voice';
import type {
  CuratedVideo,
  KidLaneId,
  LocalAudioTrackMeta,
  NeuralVoiceName,
  ParentSettings,
  ResetLogEntry,
  ResetTool,
  ResetTrigger,
  SettleDuration,
  ThemeMode,
  TopicPack,
} from '../../types/app';
import { PlaybookPrintSheet } from './PlaybookPrintSheet';
import {
  formatFileSize,
  formatResetTimestamp,
  RESET_TOOL_OPTIONS,
  RESET_TRIGGER_OPTIONS,
  SETTLE_DURATION_OPTIONS,
  summarizeResetLogs,
  TOOL_LABELS,
  TRIGGER_LABELS,
} from './resetLogMeta';

export interface ParentZoneProps {
  settings: ParentSettings;
  resetLogs: ResetLogEntry[];
  onUpdateSettings: (next: ParentSettings) => void;
  onAddResetLog: (entry: Omit<ResetLogEntry, 'id' | 'timestamp'>) => void;
  onDeleteAllData: () => Promise<void>;
  onExitParentZone: () => void;
}

type ParentTabId = 'sensory' | 'media' | 'playbook' | 'privacy';

interface TabDef {
  id: ParentTabId;
  label: string;
}

const PARENT_TABS: TabDef[] = [
  { id: 'sensory', label: 'Sensory & Home' },
  { id: 'media', label: 'Topics & Media' },
  { id: 'playbook', label: 'Reset Log & Playbook' },
  { id: 'privacy', label: 'Privacy & PIN' },
];

const LANE_TOGGLES: Array<{
  id: KidLaneId;
  label: string;
  description: string;
  accent: 'audio' | 'video' | 'buddy' | 'play';
}> = [
  {
    id: 'listen',
    label: 'Listen',
    description: 'Offline procedural soundscapes and your local audio tracks.',
    accent: 'audio',
  },
  {
    id: 'watch',
    label: 'Watch',
    description: 'Built-in calm scenery and your whitelisted safe videos.',
    accent: 'video',
  },
  {
    id: 'buddy',
    label: 'AI Buddy',
    description: 'Guided facts, choose-your-path stories, and calm voice buddy.',
    accent: 'buddy',
  },
  {
    id: 'play',
    label: 'Play',
    description: 'Pressure-free phonics, counting ten-frames, and gentle patterns.',
    accent: 'play',
  },
];

function createLocalId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getPaceLabel(rate: number): string {
  if (rate <= 0.82) return 'Extra slow & soothing';
  if (rate <= 0.93) return 'Calm default pace';
  return 'Steady conversational pace';
}

function stripAudioExtension(fileName: string): string {
  return fileName.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
}

export function ParentZone({
  settings,
  resetLogs,
  onUpdateSettings,
  onAddResetLog,
  onDeleteAllData,
  onExitParentZone,
}: ParentZoneProps) {
  const [activeTab, setActiveTab] = useState<ParentTabId>('sensory');

  // Sensory & Home state
  const [laneNotice, setLaneNotice] = useState<string | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<VoiceEngineStatus>(() =>
    getVoiceEngineStatus()
  );
  const [browserVoices, setBrowserVoices] = useState<RankedBrowserVoice[]>(() =>
    listRankedBrowserVoices()
  );

  // Topics manager state
  const [newTopicLabel, setNewTopicLabel] = useState('');
  const [topicFeedback, setTopicFeedback] = useState<{
    tone: 'calm' | 'hint';
    text: string;
  } | null>(null);
  const [confirmDeleteTopicId, setConfirmDeleteTopicId] = useState<
    string | null
  >(null);

  // Video whitelist state
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [videoTitleInput, setVideoTitleInput] = useState('');
  const [videoFeedback, setVideoFeedback] = useState<{
    tone: 'calm' | 'hint';
    text: string;
  } | null>(null);
  const [confirmDeleteVideoId, setConfirmDeleteVideoId] = useState<
    string | null
  >(null);

  // Local MP3 audio state
  const [audioTitleInput, setAudioTitleInput] = useState('');
  const [isSavingAudio, setIsSavingAudio] = useState(false);
  const [audioFeedback, setAudioFeedback] = useState<{
    tone: 'calm' | 'hint';
    text: string;
  } | null>(null);
  const [confirmDeleteTrackId, setConfirmDeleteTrackId] = useState<
    string | null
  >(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 10-second reset log state
  const [selectedTriggers, setSelectedTriggers] = useState<ResetTrigger[]>([]);
  const [selectedTools, setSelectedTools] = useState<ResetTool[]>([]);
  const [selectedSettle, setSelectedSettle] = useState<SettleDuration>('15m');
  const [resetNote, setResetNote] = useState('');
  const [logFeedback, setLogFeedback] = useState<{
    tone: 'calm' | 'hint';
    text: string;
  } | null>(null);

  // Privacy & PIN state
  const [proxyUrlDraft, setProxyUrlDraft] = useState(settings.aiProxyUrl);
  const [proxyFeedback, setProxyFeedback] = useState<{
    tone: 'calm' | 'hint';
    text: string;
  } | null>(null);
  const [childNameDraft, setChildNameDraft] = useState(
    settings.childName ?? ''
  );
  const [childNameSaved, setChildNameSaved] = useState(false);
  const [pinDraft, setPinDraft] = useState('');
  const [pinConfirmDraft, setPinConfirmDraft] = useState('');
  const [pinFeedback, setPinFeedback] = useState<{
    tone: 'calm' | 'hint';
    text: string;
  } | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);
  const [deleteAllNotice, setDeleteAllNotice] = useState<string | null>(null);

  useEffect(() => {
    setProxyUrlDraft(settings.aiProxyUrl);
  }, [settings.aiProxyUrl]);

  useEffect(() => {
    setChildNameDraft(settings.childName ?? '');
  }, [settings.childName]);

  useEffect(() => {
    setVoiceStatus(getVoiceEngineStatus());
    setBrowserVoices(listRankedBrowserVoices());
    return subscribeVoiceStatus((next) => {
      setVoiceStatus(next);
      setBrowserVoices(listRankedBrowserVoices());
    });
  }, []);

  const logSummary = useMemo(() => summarizeResetLogs(resetLogs), [resetLogs]);
  const recentLogs = useMemo(() => resetLogs.slice(0, 8), [resetLogs]);

  // -------------------------------------------------------------------------
  // Sensory & Home Handlers
  // -------------------------------------------------------------------------

  const handleThemeChange = (theme: ThemeMode) => {
    if (settings.theme === theme) return;
    playTap();
    onUpdateSettings({ ...settings, theme });
  };

  const handleVolumeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextCeiling = Number(event.target.value);
    if (!Number.isFinite(nextCeiling)) return;
    setVolumeCeiling(nextCeiling);
    onUpdateSettings({ ...settings, volumeCeiling: nextCeiling });
  };

  const handleTestChime = () => {
    setVolumeCeiling(settings.volumeCeiling);
    playTap();
  };

  const handleVoiceRateChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextRate = Number(event.target.value);
    if (!Number.isFinite(nextRate)) return;
    setVoiceRate(nextRate);
    onUpdateSettings({ ...settings, voiceRate: nextRate });
  };

  const handleNeuralVoiceChange = (voice: NeuralVoiceName) => {
    playTap();
    setNeuralVoice(voice);
    onUpdateSettings({ ...settings, neuralVoice: voice });
  };

  const handleBrowserVoiceChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextVoiceName = event.target.value;
    setPreferredBrowserVoice(nextVoiceName);
    onUpdateSettings({ ...settings, preferredBrowserVoice: nextVoiceName });
  };

  const handleTestVoice = () => {
    setVoiceRate(settings.voiceRate);
    setNeuralVoice(settings.neuralVoice ?? 'Sulafat');
    setPreferredBrowserVoice(settings.preferredBrowserVoice ?? '');
    speak('Take a slow breath. Everything is calm and quiet right here.');
  };

  const handleToggleLane = (laneId: KidLaneId, nextValue: boolean) => {
    const enabledCount = Object.values(settings.visibleLanes).filter(
      Boolean
    ).length;

    if (!nextValue && enabledCount <= 1 && settings.visibleLanes[laneId]) {
      setLaneNotice(
        'Keep at least one activity lane enabled so the home screen stays ready.'
      );
      return;
    }

    setLaneNotice(null);
    onUpdateSettings({
      ...settings,
      visibleLanes: {
        ...settings.visibleLanes,
        [laneId]: nextValue,
      },
    });
  };

  // -------------------------------------------------------------------------
  // Topics Manager Handlers
  // -------------------------------------------------------------------------

  const handleToggleTopic = (topicId: string) => {
    playTap();
    setTopicFeedback(null);
    const nextTopics = settings.topics.map((topic) =>
      topic.id === topicId ? { ...topic, enabled: !topic.enabled } : topic
    );
    onUpdateSettings({ ...settings, topics: nextTopics });
  };

  const handleAddTopic = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = newTopicLabel.trim();
    if (!trimmed) {
      setTopicFeedback({
        tone: 'hint',
        text: 'Enter a topic name first (for example: Trains, Dinosaurs, or Ocean Life).',
      });
      return;
    }

    const exists = settings.topics.some(
      (t) => t.label.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setTopicFeedback({
        tone: 'hint',
        text: `"${trimmed}" is already in your topic list.`,
      });
      return;
    }

    const nextTopic: TopicPack = {
      id: createLocalId('topic'),
      label: trimmed,
      iconKey: 'custom',
      enabled: true,
      builtIn: false,
    };

    playTap();
    onUpdateSettings({
      ...settings,
      topics: [...settings.topics, nextTopic],
    });
    setNewTopicLabel('');
    setTopicFeedback({
      tone: 'calm',
      text: `Added "${trimmed}" to special-interest topics.`,
    });
  };

  const handleConfirmDeleteTopic = (topicId: string) => {
    playTap();
    const nextTopics = settings.topics.filter((t) => t.id !== topicId);
    onUpdateSettings({ ...settings, topics: nextTopics });
    setConfirmDeleteTopicId(null);
    setTopicFeedback({
      tone: 'calm',
      text: 'Custom topic removed.',
    });
  };

  // -------------------------------------------------------------------------
  // Curated Safe Video Whitelist Handlers
  // -------------------------------------------------------------------------

  const handleAddVideo = (event: FormEvent) => {
    event.preventDefault();
    const rawUrl = videoUrlInput.trim();
    if (!rawUrl) {
      setVideoFeedback({
        tone: 'hint',
        text: 'Paste a YouTube watch link, youtu.be link, or 11-character video ID.',
      });
      return;
    }

    const safeEmbed = toSafeYouTubeEmbedUrl(rawUrl);
    const videoId = extractYouTubeVideoId(rawUrl);

    if (!safeEmbed || !videoId) {
      setVideoFeedback({
        tone: 'hint',
        text: 'That link was not recognized as a YouTube video. Try a standard youtube.com/watch?v=... or youtu.be/... link.',
      });
      return;
    }

    const alreadyAdded = settings.curatedVideos.some(
      (v) => v.kind === 'youtube' && v.embedUrl === safeEmbed
    );
    if (alreadyAdded) {
      setVideoFeedback({
        tone: 'hint',
        text: 'That video is already in your safe Watch whitelist.',
      });
      return;
    }

    const existingYouTubeCount = settings.curatedVideos.filter(
      (v) => v.kind === 'youtube'
    ).length;
    const resolvedTitle =
      videoTitleInput.trim() || `Calm Video ${existingYouTubeCount + 1}`;

    const nextVideo: CuratedVideo = {
      id: createLocalId('yt'),
      title: resolvedTitle,
      kind: 'youtube',
      embedUrl: safeEmbed,
      sourceUrl: rawUrl,
      subtitle: `Safe YouTube embed (${videoId})`,
      builtIn: false,
    };

    playTap();
    onUpdateSettings({
      ...settings,
      curatedVideos: [...settings.curatedVideos, nextVideo],
    });
    setVideoUrlInput('');
    setVideoTitleInput('');
    setVideoFeedback({
      tone: 'calm',
      text: `Added "${resolvedTitle}" using privacy-enhanced youtube-nocookie.com embed.`,
    });
  };

  const handleConfirmDeleteVideo = (videoId: string) => {
    playTap();
    const nextVideos = settings.curatedVideos.filter((v) => v.id !== videoId);
    onUpdateSettings({ ...settings, curatedVideos: nextVideos });
    setConfirmDeleteVideoId(null);
    setVideoFeedback({
      tone: 'calm',
      text: 'Video removed from Watch whitelist.',
    });
  };

  // -------------------------------------------------------------------------
  // Local MP3 Audio Slot Handlers
  // -------------------------------------------------------------------------

  const handleAudioFileChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const looksLikeAudio =
      file.type.startsWith('audio/') ||
      /\.(mp3|m4a|wav|ogg|aac|flac|opus)$/i.test(file.name);

    if (!looksLikeAudio) {
      setAudioFeedback({
        tone: 'hint',
        text: 'Please choose an audio file (such as MP3, M4A, or WAV).',
      });
      return;
    }

    setIsSavingAudio(true);
    setAudioFeedback(null);

    try {
      const id = createLocalId('audio');
      await saveAudioBlob(id, file);

      const fallbackTitle = stripAudioExtension(file.name) || 'Calm Audio';
      const title = audioTitleInput.trim() || fallbackTitle;

      const meta: LocalAudioTrackMeta = {
        id,
        title,
        fileName: file.name,
        mimeType: file.type || 'audio/mpeg',
        sizeBytes: file.size,
        addedAt: new Date().toISOString(),
      };

      onUpdateSettings({
        ...settings,
        localAudioTracks: [...settings.localAudioTracks, meta],
      });
      setAudioTitleInput('');
      setAudioFeedback({
        tone: 'calm',
        text: `"${title}" saved on this device for offline Listen playback.`,
      });
    } catch {
      setAudioFeedback({
        tone: 'hint',
        text: 'Could not save this audio file to local browser storage. Try a smaller file or check private browsing limits.',
      });
    } finally {
      setIsSavingAudio(false);
    }
  };

  const handleConfirmDeleteTrack = async (trackId: string) => {
    playTap();
    await deleteAudioBlob(trackId);
    const nextTracks = settings.localAudioTracks.filter(
      (t) => t.id !== trackId
    );
    onUpdateSettings({ ...settings, localAudioTracks: nextTracks });
    setConfirmDeleteTrackId(null);
    setAudioFeedback({
      tone: 'calm',
      text: 'Local audio track deleted from this device.',
    });
  };

  // -------------------------------------------------------------------------
  // 10-Second Reset Log Handlers
  // -------------------------------------------------------------------------

  const toggleTrigger = (trigger: ResetTrigger) => {
    playTap();
    setLogFeedback(null);
    setSelectedTriggers((prev) =>
      prev.includes(trigger)
        ? prev.filter((item) => item !== trigger)
        : [...prev, trigger]
    );
  };

  const toggleTool = (tool: ResetTool) => {
    playTap();
    setLogFeedback(null);
    setSelectedTools((prev) =>
      prev.includes(tool)
        ? prev.filter((item) => item !== tool)
        : [...prev, tool]
    );
  };

  const handleSaveResetEntry = () => {
    if (selectedTriggers.length === 0 && selectedTools.length === 0) {
      setLogFeedback({
        tone: 'hint',
        text: 'Tap at least one trigger or calming tool before saving.',
      });
      return;
    }

    playTap();
    onAddResetLog({
      triggers: selectedTriggers,
      tools: selectedTools,
      settleTime: selectedSettle,
      note: resetNote.trim() || undefined,
    });

    setSelectedTriggers([]);
    setSelectedTools([]);
    setSelectedSettle('15m');
    setResetNote('');
    setLogFeedback({
      tone: 'calm',
      text: 'Saved locally',
    });
  };

  const handlePrintPlaybook = () => {
    playTap();
    window.print();
  };

  // -------------------------------------------------------------------------
  // Privacy & PIN Handlers
  // -------------------------------------------------------------------------

  const handleSaveProxyUrl = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = proxyUrlDraft.trim();

    if (
      trimmed &&
      !/^(https?:\/\/|\/)/i.test(trimmed)
    ) {
      setProxyFeedback({
        tone: 'hint',
        text: 'Enter a full https:// URL, a local http:// endpoint, or leave blank for 100% offline demo mode.',
      });
      return;
    }

    playTap();
    onUpdateSettings({ ...settings, aiProxyUrl: trimmed });
    setProxyFeedback({
      tone: 'calm',
      text: trimmed
        ? 'Remote AI proxy URL saved. Requests remain stateless with zero persistent logs.'
        : 'Cleared proxy URL. AI Buddy is now in 100% offline demo mode.',
    });
  };

  const handleClearProxyUrl = () => {
    playTap();
    setProxyUrlDraft('');
    onUpdateSettings({ ...settings, aiProxyUrl: '' });
    setProxyFeedback({
      tone: 'calm',
      text: 'Switched to 100% offline demo mode.',
    });
  };

  const handleSaveChildName = (event: FormEvent) => {
    event.preventDefault();
    playTap();
    onUpdateSettings({ ...settings, childName: childNameDraft.trim() });
    setChildNameSaved(true);
  };

  const handleUpdatePin = (event: FormEvent) => {
    event.preventDefault();
    if (!/^\d{4}$/.test(pinDraft)) {
      setPinFeedback({
        tone: 'hint',
        text: 'Please enter a 4-digit numeric PIN (digits 0–9).',
      });
      return;
    }
    if (pinDraft !== pinConfirmDraft) {
      setPinFeedback({
        tone: 'hint',
        text: 'The two PIN entries do not match yet. Please try again.',
      });
      return;
    }

    playTap();
    onUpdateSettings({ ...settings, pin: pinDraft });
    setPinDraft('');
    setPinConfirmDraft('');
    setPinFeedback({
      tone: 'calm',
      text: 'Parent PIN updated locally.',
    });
  };

  const handleConfirmDeleteAllData = async () => {
    setIsDeletingAll(true);
    setDeleteAllNotice(null);
    try {
      await onDeleteAllData();
      setConfirmDeleteAll(false);
      setDeleteAllNotice(
        'All local settings, reset logs, and uploaded audio tracks have been cleared.'
      );
    } finally {
      setIsDeletingAll(false);
    }
  };

  const volumePercent = Math.round(settings.volumeCeiling * 100);

  return (
    <>
      <div className="no-print mx-auto w-full max-w-4xl px-4 pb-16 pt-2 sm:px-6">
        {/* Top Workspace Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <CalmButton
                variant="surface"
                size="sm"
                accent="calm"
                icon={<HomeArrowIcon size={18} />}
                label="Back to Kid Home"
                onClick={onExitParentZone}
              />
              <span className="rounded-full border border-hairline bg-elevated px-3 py-1 text-xs font-medium text-muted">
                Local-only · PIN Protected
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
              Parent Zone
            </h1>
            <p className="mt-1 text-sm text-muted">
              Sensory defaults, whitelisted calm media, and your private
              device-only reset log.
            </p>
          </div>

          <div className="shrink-0">
            <CalmButton
              variant="surface"
              size="sm"
              accent="audio"
              icon={<PrintIcon size={18} />}
              label="Print Playbook"
              onClick={handlePrintPlaybook}
            />
          </div>
        </div>

        {/* Calm Section Navigation Tabs */}
        <nav
          role="tablist"
          aria-label="Parent Zone sections"
          className="mb-6 flex flex-wrap gap-2"
        >
          {PARENT_TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  playTap();
                  setActiveTab(tab.id);
                }}
                className={`calm-transition calm-press min-h-[48px] rounded-2xl border px-4 py-2.5 text-sm font-medium ${
                  selected
                    ? 'border-accent-audio border-b-4 border-b-lip-audio bg-accent-audio text-on-accent font-semibold'
                    : 'border-hairline border-b-4 border-b-lip-card bg-card text-ink hover:bg-elevated'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* ================================================================= */}
        {/* TAB 1: SENSORY & HOME                                             */}
        {/* ================================================================= */}
        {activeTab === 'sensory' && (
          <div className="calm-fade-in space-y-6">
            {/* Theme Toggle */}
            <CalmCard padding="lg" tactile>
              <h2 className="font-display text-lg font-bold text-ink">
                Visual Theme
              </h2>
              <p className="mt-1 text-sm text-muted">
                Evening Calm is the default low-glare palette. Switch to warm
                matte Day Calm for bright rooms.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={settings.theme === 'evening'}
                  onClick={() => handleThemeChange('evening')}
                  className={`calm-transition calm-press flex items-start justify-between gap-3 rounded-2xl border p-4 text-left ${
                    settings.theme === 'evening'
                      ? 'border-accent-calm border-b-4 border-b-lip-calm bg-elevated'
                      : 'border-hairline border-b-4 border-b-lip-card bg-card hover:bg-elevated'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="inline-block h-4 w-4 rounded-full border border-[#394552] bg-[#1C2229]"
                      />
                      <span className="font-display text-base font-bold text-ink">
                        Evening Calm
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      Soft matte charcoal canvas (#1C2229) for dim rooms and
                      sensory rest.
                    </p>
                  </div>
                  {settings.theme === 'evening' && (
                    <CheckCircleIcon
                      size={22}
                      className="shrink-0 text-accent-calm"
                    />
                  )}
                </button>

                <button
                  type="button"
                  aria-pressed={settings.theme === 'day'}
                  onClick={() => handleThemeChange('day')}
                  className={`calm-transition calm-press flex items-start justify-between gap-3 rounded-2xl border p-4 text-left ${
                    settings.theme === 'day'
                      ? 'border-accent-calm border-b-4 border-b-lip-calm bg-elevated'
                      : 'border-hairline border-b-4 border-b-lip-card bg-card hover:bg-elevated'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="inline-block h-4 w-4 rounded-full border border-[#D8D1C4] bg-[#F4F1EA]"
                      />
                      <span className="font-display text-base font-bold text-ink">
                        Day Calm
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      Warm matte paper surface (#F4F1EA) with zero harsh glare.
                    </p>
                  </div>
                  {settings.theme === 'day' && (
                    <CheckCircleIcon
                      size={22}
                      className="shrink-0 text-accent-calm"
                    />
                  )}
                </button>
              </div>
            </CalmCard>

            {/* Volume Ceiling & Voice Speed */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <CalmCard padding="lg" tactile>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-ink">
                      Master Soft Volume Ceiling
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                      Caps soundscapes, chimes, and local MP3 playback.
                    </p>
                  </div>
                  <span className="tabular-nums rounded-xl border border-hairline bg-elevated px-3 py-1.5 font-display text-base font-bold text-ink">
                    {volumePercent}%
                  </span>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="volume-ceiling-slider"
                    className="sr-only"
                  >
                    Master soft volume ceiling percentage
                  </label>
                  <input
                    id="volume-ceiling-slider"
                    type="range"
                    min={0.2}
                    max={1.0}
                    step={0.05}
                    value={settings.volumeCeiling}
                    onChange={handleVolumeChange}
                    className="h-3 w-full cursor-pointer accent-accent-audio"
                  />
                  <div className="tabular-nums mt-1.5 flex justify-between text-xs text-muted">
                    <span>20% whisper</span>
                    <span>75% default</span>
                    <span>100%</span>
                  </div>
                </div>

                <div className="mt-5">
                  <CalmButton
                    variant="surface"
                    size="sm"
                    accent="audio"
                    icon={<VolumeIcon size={18} />}
                    label="Test Chime"
                    onClick={handleTestChime}
                  />
                </div>
              </CalmCard>

              <CalmCard padding="lg" tactile>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-ink">
                      Voice Speed
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                      Locked calm voice pace ({getPaceLabel(settings.voiceRate)}
                      ).
                    </p>
                  </div>
                  <span className="tabular-nums rounded-xl border border-hairline bg-elevated px-3 py-1.5 font-display text-base font-bold text-ink">
                    {settings.voiceRate.toFixed(2)}×
                  </span>
                </div>

                <div className="mt-5">
                  <label htmlFor="voice-speed-slider" className="sr-only">
                    Voice playback speed
                  </label>
                  <input
                    id="voice-speed-slider"
                    type="range"
                    min={0.75}
                    max={1.05}
                    step={0.02}
                    value={settings.voiceRate}
                    onChange={handleVoiceRateChange}
                    className="h-3 w-full cursor-pointer accent-accent-buddy"
                  />
                  <div className="tabular-nums mt-1.5 flex justify-between text-xs text-muted">
                    <span>0.75× slower</span>
                    <span>0.92× default</span>
                    <span>1.05×</span>
                  </div>
                </div>

                <div className="mt-5">
                  <CalmButton
                    variant="surface"
                    size="sm"
                    accent="buddy"
                    icon={<VolumeIcon size={18} />}
                    label="Test Voice"
                    onClick={handleTestVoice}
                  />
                </div>
              </CalmCard>
            </div>

            {/* Soothing Voice Selector (Lifelike Neural AI + Device Fallback) */}
            <CalmCard padding="lg" tactile>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-ink">
                    Soothing Voice
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {voiceStatus.neuralAvailable
                      ? 'Lifelike Gemini neural speech is active with offline clip caching.'
                      : 'Using your device’s warmest natural voice. Add GEMINI_API_KEY in Vercel settings to unlock studio-lifelike neural speech.'}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    voiceStatus.neuralAvailable
                      ? 'border-accent-calm bg-elevated text-ink'
                      : 'border-hairline bg-elevated text-muted'
                  }`}
                >
                  {voiceStatus.neuralAvailable
                    ? 'Lifelike AI Voice Active'
                    : 'Natural Device Voice'}
                </span>
              </div>

              <div className="mt-5 space-y-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Lifelike AI Voice Persona (Gemini 3.8 TTS)
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {NEURAL_VOICE_OPTIONS.map((option) => {
                      const active =
                        (settings.neuralVoice ?? 'Sulafat') === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleNeuralVoiceChange(option.id)}
                          className={`calm-transition calm-press flex flex-col items-start rounded-2xl border p-3 text-left ${
                            active
                              ? 'border-accent-buddy border-b-4 border-b-lip-buddy bg-elevated'
                              : 'border-hairline border-b-4 border-b-lip-card bg-card hover:bg-elevated'
                          }`}
                        >
                          <span className="font-display text-sm font-bold text-ink">
                            {option.label}
                          </span>
                          <span className="mt-0.5 text-xs text-muted">
                            {option.tone}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="device-voice-select"
                    className="block text-xs font-semibold uppercase tracking-wide text-muted"
                  >
                    Offline / Device Fallback Voice
                  </label>
                  <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <select
                      id="device-voice-select"
                      value={settings.preferredBrowserVoice ?? ''}
                      onChange={handleBrowserVoiceChange}
                      className="min-h-[48px] flex-1 rounded-2xl border border-hairline bg-elevated px-4 py-2.5 text-sm text-ink focus:border-accent-buddy focus:outline-none"
                    >
                      <option value="">
                        Auto (Warmest natural voice
                        {voiceStatus.activeBrowserVoiceName
                          ? `: ${voiceStatus.activeBrowserVoiceName}`
                          : ''}
                        )
                      </option>
                      {browserVoices.map((entry) => (
                        <option key={`${entry.name}-${entry.lang}`} value={entry.name}>
                          {entry.name} ({entry.lang}) · {entry.badge}
                        </option>
                      ))}
                    </select>
                    <CalmButton
                      variant="surface"
                      size="sm"
                      accent="buddy"
                      icon={<VolumeIcon size={18} />}
                      label="Preview"
                      onClick={handleTestVoice}
                    />
                  </div>
                </div>
              </div>
            </CalmCard>

            {/* Home Tile Visibility Toggles */}
            <CalmCard padding="lg" tactile>
              <h2 className="font-display text-lg font-bold text-ink">
                Home Tile Visibility
              </h2>
              <p className="mt-1 text-sm text-muted">
                Choose which giant calm tiles appear on the Kid Home screen.
                Hidden lanes stay off-screen for simpler transitions.
              </p>

              {laneNotice && (
                <div
                  role="status"
                  className="mt-4 rounded-2xl border border-accent-hint px-4 py-3 text-sm text-ink"
                  style={{ backgroundColor: 'var(--surface-hint)' }}
                >
                  {laneNotice}
                </div>
              )}

              <div className="mt-4 divide-y divide-hairline">
                {LANE_TOGGLES.map((lane) => (
                  <div key={lane.id} className="py-3 first:pt-1 last:pb-1">
                    <SoftToggle
                      id={`lane-toggle-${lane.id}`}
                      checked={settings.visibleLanes[lane.id]}
                      onChange={(next: boolean) =>
                        handleToggleLane(lane.id, next)
                      }
                      label={lane.label}
                      description={lane.description}
                      accent={lane.accent}
                    />
                  </div>
                ))}
              </div>
            </CalmCard>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: TOPICS & MEDIA                                             */}
        {/* ================================================================= */}
        {activeTab === 'media' && (
          <div className="calm-fade-in space-y-6">
            {/* Special Interest Topic Chips Manager */}
            <CalmCard padding="lg" tactile>
              <h2 className="font-display text-lg font-bold text-ink">
                Special Interest Topics
              </h2>
              <p className="mt-1 text-sm text-muted">
                Toggle built-in packs or add custom favorite interests for AI
                Buddy facts and calm stories.
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {settings.topics.map((topic) => {
                  const isConfirming = confirmDeleteTopicId === topic.id;
                  return (
                    <div
                      key={topic.id}
                      className={`calm-transition flex items-center gap-1.5 rounded-2xl border p-1.5 ${
                        topic.enabled
                          ? 'border-accent-buddy bg-elevated'
                          : 'border-hairline bg-card opacity-70'
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={topic.enabled}
                        onClick={() => handleToggleTopic(topic.id)}
                        className="calm-press flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium text-ink"
                      >
                        <TopicIcon
                          topic={topic.iconKey}
                          size={18}
                          className="text-accent-buddy"
                        />
                        <span>{topic.label}</span>
                        {topic.enabled && (
                          <CheckCircleIcon
                            size={16}
                            className="text-accent-calm"
                          />
                        )}
                      </button>

                      {!topic.builtIn && !isConfirming && (
                        <button
                          type="button"
                          aria-label={`Remove ${topic.label}`}
                          onClick={() => {
                            playTap();
                            setConfirmDeleteTopicId(topic.id);
                          }}
                          className="calm-press flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-muted hover:bg-card hover:text-ink"
                        >
                          <TrashIcon size={16} />
                        </button>
                      )}

                      {!topic.builtIn && isConfirming && (
                        <div className="flex items-center gap-1 pr-1">
                          <button
                            type="button"
                            onClick={() => handleConfirmDeleteTopic(topic.id)}
                            className="calm-press min-h-[36px] rounded-xl border border-accent-hint px-2.5 text-xs font-semibold text-ink"
                            style={{ backgroundColor: 'var(--surface-hint)' }}
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteTopicId(null)}
                            className="calm-press min-h-[36px] rounded-xl border border-hairline bg-card px-2.5 text-xs text-muted"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleAddTopic}
                className="mt-4 flex flex-col gap-3 sm:flex-row"
              >
                <label htmlFor="new-topic-input" className="sr-only">
                  Add custom special-interest topic
                </label>
                <input
                  id="new-topic-input"
                  type="text"
                  maxLength={32}
                  value={newTopicLabel}
                  onChange={(e) => {
                    setNewTopicLabel(e.target.value);
                    setTopicFeedback(null);
                  }}
                  placeholder="Add custom topic (e.g. Trains, Dinosaurs, Planets)"
                  className="min-h-[48px] flex-1 rounded-2xl border border-hairline bg-elevated px-4 text-sm text-ink placeholder:text-muted"
                />
                <CalmButton
                  type="submit"
                  variant="surface"
                  size="sm"
                  accent="buddy"
                  icon={<PlusIcon size={18} />}
                  label="Add Topic"
                />
              </form>

              {topicFeedback && (
                <p
                  role="status"
                  className="mt-3 rounded-2xl border px-3.5 py-2.5 text-sm text-ink"
                  style={{
                    borderColor:
                      topicFeedback.tone === 'calm'
                        ? 'var(--accent-calm)'
                        : 'var(--accent-hint)',
                    backgroundColor:
                      topicFeedback.tone === 'calm'
                        ? 'var(--surface-calm)'
                        : 'var(--surface-hint)',
                  }}
                >
                  {topicFeedback.text}
                </p>
              )}
            </CalmCard>

            {/* Curated Safe Video URL Whitelist */}
            <CalmCard padding="lg" tactile>
              <h2 className="font-display text-lg font-bold text-ink">
                Curated Safe Video Whitelist
              </h2>
              <p className="mt-1 text-sm text-muted">
                Add trusted YouTube links. Calm Station automatically converts
                each URL into a privacy-enhanced{' '}
                <span className="font-medium text-ink">
                  youtube-nocookie.com
                </span>{' '}
                embed with related videos disabled and manual play only.
              </p>

              <form onSubmit={handleAddVideo} className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="safe-video-url"
                      className="mb-1.5 block text-xs font-medium text-muted"
                    >
                      YouTube URL or Video ID
                    </label>
                    <input
                      id="safe-video-url"
                      type="text"
                      value={videoUrlInput}
                      onChange={(e) => {
                        setVideoUrlInput(e.target.value);
                        setVideoFeedback(null);
                      }}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="min-h-[48px] w-full rounded-2xl border border-hairline bg-elevated px-4 text-sm text-ink placeholder:text-muted"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="safe-video-title"
                      className="mb-1.5 block text-xs font-medium text-muted"
                    >
                      Custom Title (optional)
                    </label>
                    <input
                      id="safe-video-title"
                      type="text"
                      maxLength={48}
                      value={videoTitleInput}
                      onChange={(e) => setVideoTitleInput(e.target.value)}
                      placeholder="e.g. Slow Steam Train Ride"
                      className="min-h-[48px] w-full rounded-2xl border border-hairline bg-elevated px-4 text-sm text-ink placeholder:text-muted"
                    />
                  </div>
                </div>

                <div>
                  <CalmButton
                    type="submit"
                    variant="surface"
                    size="sm"
                    accent="video"
                    icon={<PlusIcon size={18} />}
                    label="Add Safe Video"
                  />
                </div>
              </form>

              {videoFeedback && (
                <div
                  role="status"
                  className="mt-3 rounded-2xl border px-4 py-3 text-sm text-ink"
                  style={{
                    borderColor:
                      videoFeedback.tone === 'calm'
                        ? 'var(--accent-calm)'
                        : 'var(--accent-hint)',
                    backgroundColor:
                      videoFeedback.tone === 'calm'
                        ? 'var(--surface-calm)'
                        : 'var(--surface-hint)',
                  }}
                >
                  {videoFeedback.text}
                </div>
              )}

              <ul className="mt-5 space-y-2.5">
                {settings.curatedVideos.map((video) => {
                  const isOfflineScene = video.kind === 'scenery';
                  const isConfirming = confirmDeleteVideoId === video.id;
                  return (
                    <li
                      key={video.id}
                      className="flex flex-col gap-2.5 rounded-2xl border border-hairline bg-elevated p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-bold text-ink">
                            {video.title}
                          </span>
                          <span
                            className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium text-ink"
                            style={{
                              borderColor: isOfflineScene
                                ? 'var(--accent-calm)'
                                : 'var(--accent-video)',
                              backgroundColor: isOfflineScene
                                ? 'var(--surface-calm)'
                                : 'var(--surface-video)',
                            }}
                          >
                            {isOfflineScene
                              ? 'Offline Scene'
                              : 'YouTube Safe Embed'}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs text-muted">
                          {isOfflineScene
                            ? video.subtitle ?? 'Built-in calm offline visual'
                            : video.embedUrl}
                        </p>
                      </div>

                      {!isOfflineScene && !isConfirming && (
                        <button
                          type="button"
                          aria-label={`Remove ${video.title}`}
                          onClick={() => {
                            playTap();
                            setConfirmDeleteVideoId(video.id);
                          }}
                          className="calm-press inline-flex min-h-[42px] shrink-0 items-center gap-1.5 self-start rounded-xl border border-hairline bg-card px-3 text-xs font-medium text-muted hover:text-ink sm:self-center"
                        >
                          <TrashIcon size={15} />
                          <span>Remove</span>
                        </button>
                      )}

                      {!isOfflineScene && isConfirming && (
                        <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
                          <span className="text-xs font-medium text-accent-hint">
                            Remove video?
                          </span>
                          <button
                            type="button"
                            onClick={() => handleConfirmDeleteVideo(video.id)}
                            className="calm-press min-h-[40px] rounded-xl border border-accent-hint px-3 text-xs font-semibold text-ink"
                            style={{ backgroundColor: 'var(--surface-hint)' }}
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteVideoId(null)}
                            className="calm-press min-h-[40px] rounded-xl border border-hairline bg-card px-3 text-xs text-muted"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </CalmCard>

            {/* Local MP3 Audio Slot */}
            <CalmCard padding="lg" tactile>
              <h2 className="font-display text-lg font-bold text-ink">
                Local MP3 Audio Slot
              </h2>
              <p className="mt-1 text-sm text-muted">
                Upload a familiar lullaby, bedtime story, or gentle MP3 track.
                Files are stored privately in IndexedDB on this device and play
                completely offline in Listen.
              </p>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label
                    htmlFor="local-audio-title"
                    className="mb-1.5 block text-xs font-medium text-muted"
                  >
                    Track Title (optional — uses filename if blank)
                  </label>
                  <input
                    id="local-audio-title"
                    type="text"
                    maxLength={48}
                    value={audioTitleInput}
                    onChange={(e) => setAudioTitleInput(e.target.value)}
                    placeholder="e.g. Grandma's Bedtime Story"
                    className="min-h-[48px] w-full rounded-2xl border border-hairline bg-elevated px-4 text-sm text-ink placeholder:text-muted"
                  />
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/mpeg,audio/mp3,audio/*"
                  onChange={handleAudioFileChange}
                  className="sr-only"
                  aria-label="Upload local MP3 audio file"
                />

                <CalmButton
                  type="button"
                  variant="surface"
                  size="sm"
                  accent="audio"
                  disabled={isSavingAudio}
                  icon={<UploadIcon size={18} />}
                  label={isSavingAudio ? 'Saving locally...' : 'Upload Audio'}
                  onClick={() => fileInputRef.current?.click()}
                />
              </div>

              {audioFeedback && (
                <div
                  role="status"
                  className="mt-3 rounded-2xl border px-4 py-3 text-sm text-ink"
                  style={{
                    borderColor:
                      audioFeedback.tone === 'calm'
                        ? 'var(--accent-calm)'
                        : 'var(--accent-hint)',
                    backgroundColor:
                      audioFeedback.tone === 'calm'
                        ? 'var(--surface-calm)'
                        : 'var(--surface-hint)',
                  }}
                >
                  {audioFeedback.text}
                </div>
              )}

              {settings.localAudioTracks.length > 0 ? (
                <ul className="mt-5 space-y-2.5">
                  {settings.localAudioTracks.map((track) => {
                    const isConfirming = confirmDeleteTrackId === track.id;
                    return (
                      <li
                        key={track.id}
                        className="flex flex-col gap-2.5 rounded-2xl border border-hairline bg-elevated p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-ink">
                            {track.title}
                          </p>
                          <p className="tabular-nums mt-0.5 truncate text-xs text-muted">
                            {track.fileName} · {formatFileSize(track.sizeBytes)}
                          </p>
                        </div>

                        {!isConfirming ? (
                          <button
                            type="button"
                            aria-label={`Delete ${track.title}`}
                            onClick={() => {
                              playTap();
                              setConfirmDeleteTrackId(track.id);
                            }}
                            className="calm-press inline-flex min-h-[42px] shrink-0 items-center gap-1.5 self-start rounded-xl border border-hairline bg-card px-3 text-xs font-medium text-muted hover:text-ink sm:self-center"
                          >
                            <TrashIcon size={15} />
                            <span>Remove</span>
                          </button>
                        ) : (
                          <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
                            <span className="text-xs font-medium text-accent-hint">
                              Delete file?
                            </span>
                            <button
                              type="button"
                              onClick={() => handleConfirmDeleteTrack(track.id)}
                              className="calm-press min-h-[40px] rounded-xl border border-accent-hint px-3 text-xs font-semibold text-ink"
                              style={{ backgroundColor: 'var(--surface-hint)' }}
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteTrackId(null)}
                              className="calm-press min-h-[40px] rounded-xl border border-hairline bg-card px-3 text-xs text-muted"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 rounded-2xl border border-hairline bg-elevated px-4 py-3 text-sm text-muted">
                  No local audio files saved yet. Uploaded tracks appear inside
                  the Listen lane right alongside the built-in soundscapes.
                </p>
              )}
            </CalmCard>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 3: RESET LOG & PLAYBOOK                                       */}
        {/* ================================================================= */}
        {activeTab === 'playbook' && (
          <div className="calm-fade-in space-y-6">
            {/* 10-Second Reset Log */}
            <CalmCard padding="lg" tactile>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-ink">
                    10-Second Reset Log
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Quick 3-tap private log to notice what helps most. Stored
                    only on this device.
                  </p>
                </div>
                <CalmButton
                  variant="surface"
                  size="sm"
                  accent="audio"
                  icon={<PrintIcon size={18} />}
                  label="Print One-Page Playbook"
                  onClick={handlePrintPlaybook}
                />
              </div>

              {/* Step 1: Triggers */}
              <div className="mt-5">
                <p className="mb-2.5 text-xs font-semibold tracking-wide text-muted uppercase">
                  1. Triggers (tap any)
                </p>
                <div className="flex flex-wrap gap-2">
                  {RESET_TRIGGER_OPTIONS.map((opt) => {
                    const active = selectedTriggers.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleTrigger(opt.id)}
                        className={`calm-transition calm-press min-h-[46px] rounded-full border px-4 py-2 text-sm font-medium ${
                          active
                            ? 'border-accent-hint border-b-4 border-b-lip-hint bg-accent-hint text-on-accent font-semibold'
                            : 'border-hairline border-b-4 border-b-lip-card bg-elevated text-ink hover:bg-card'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Tools Used */}
              <div className="mt-5">
                <p className="mb-2.5 text-xs font-semibold tracking-wide text-muted uppercase">
                  2. Tools Used (tap any)
                </p>
                <div className="flex flex-wrap gap-2">
                  {RESET_TOOL_OPTIONS.map((opt) => {
                    const active = selectedTools.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleTool(opt.id)}
                        className={`calm-transition calm-press min-h-[46px] rounded-full border px-4 py-2 text-sm font-medium ${
                          active
                            ? 'border-accent-calm border-b-4 border-b-lip-calm bg-accent-calm text-on-accent font-semibold'
                            : 'border-hairline border-b-4 border-b-lip-card bg-elevated text-ink hover:bg-card'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Settle Time */}
              <div className="mt-5">
                <p className="mb-2.5 text-xs font-semibold tracking-wide text-muted uppercase">
                  3. Settle Time
                </p>
                <div className="flex flex-wrap gap-2">
                  {SETTLE_DURATION_OPTIONS.map((opt) => {
                    const active = selectedSettle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          playTap();
                          setSelectedSettle(opt.id);
                        }}
                        className={`calm-transition calm-press tabular-nums min-h-[46px] min-w-[78px] rounded-full border px-5 py-2 text-sm font-semibold ${
                          active
                            ? 'border-accent-audio border-b-4 border-b-lip-audio bg-accent-audio text-on-accent'
                            : 'border-hairline border-b-4 border-b-lip-card bg-elevated text-ink hover:bg-card'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional short note */}
              <div className="mt-5">
                <label
                  htmlFor="reset-log-note"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  Short Note (optional)
                </label>
                <input
                  id="reset-log-note"
                  type="text"
                  maxLength={100}
                  value={resetNote}
                  onChange={(e) => setResetNote(e.target.value)}
                  placeholder="e.g. Warm Rain + dimmed lights helped quickly"
                  className="min-h-[46px] w-full rounded-2xl border border-hairline bg-elevated px-4 text-sm text-ink placeholder:text-muted"
                />
              </div>

              {/* Save Action */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <CalmButton
                  variant="solid"
                  size="sm"
                  accent="calm"
                  icon={<CheckCircleIcon size={18} />}
                  label="Save Reset Entry"
                  onClick={handleSaveResetEntry}
                />

                {logFeedback && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium text-ink"
                    style={{
                      borderColor:
                        logFeedback.tone === 'calm'
                          ? 'var(--accent-calm)'
                          : 'var(--accent-hint)',
                      backgroundColor:
                        logFeedback.tone === 'calm'
                          ? 'var(--surface-calm)'
                          : 'var(--surface-hint)',
                    }}
                  >
                    {logFeedback.tone === 'calm' && (
                      <CheckCircleIcon
                        size={16}
                        className="text-accent-calm"
                      />
                    )}
                    {logFeedback.text}
                  </span>
                )}
              </div>
            </CalmCard>

            {/* Quick Top Tools & Top Triggers Summary */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <CalmCard padding="lg" tactile>
                <h3 className="font-display text-base font-bold text-ink">
                  Top Calming Tools
                </h3>
                {logSummary.topTools.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {logSummary.topTools.slice(0, 5).map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between rounded-xl border border-hairline bg-elevated px-3.5 py-2 text-sm"
                      >
                        <span className="font-medium text-ink">
                          {item.label}
                        </span>
                        <span
                          className="tabular-nums rounded-full px-2.5 py-0.5 text-xs font-semibold text-ink"
                          style={{ backgroundColor: 'var(--surface-calm)' }}
                        >
                          {item.count}×
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted">
                    Save a reset entry above to see which calming tools work
                    most reliably.
                  </p>
                )}
              </CalmCard>

              <CalmCard padding="lg" tactile>
                <h3 className="font-display text-base font-bold text-ink">
                  Common Triggers
                </h3>
                {logSummary.topTriggers.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {logSummary.topTriggers.slice(0, 5).map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between rounded-xl border border-hairline bg-elevated px-3.5 py-2 text-sm"
                      >
                        <span className="font-medium text-ink">
                          {item.label}
                        </span>
                        <span
                          className="tabular-nums rounded-full px-2.5 py-0.5 text-xs font-semibold text-ink"
                          style={{ backgroundColor: 'var(--surface-hint)' }}
                        >
                          {item.count}×
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted">
                    Patterns across recent resets will appear here locally.
                  </p>
                )}
              </CalmCard>
            </div>

            {/* Recent Reset Entries (Last 8) */}
            <CalmCard padding="lg" tactile>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-base font-bold text-ink">
                  Recent Reset Entries
                </h3>
                <span className="tabular-nums text-xs text-muted">
                  Showing {recentLogs.length} of {resetLogs.length}
                </span>
              </div>

              {recentLogs.length > 0 ? (
                <ul className="mt-4 space-y-2.5">
                  {recentLogs.map((entry) => (
                    <li
                      key={entry.id}
                      className="rounded-2xl border border-hairline bg-elevated p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="tabular-nums text-xs font-medium text-muted">
                          {formatResetTimestamp(entry.timestamp)}
                        </span>
                        <span
                          className="tabular-nums rounded-full border border-accent-audio px-2.5 py-0.5 text-xs font-semibold text-ink"
                          style={{ backgroundColor: 'var(--surface-audio)' }}
                        >
                          Settled in {entry.settleTime}
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {entry.triggers.map((trigger) => (
                          <span
                            key={`tr-${trigger}`}
                            className="rounded-full border border-accent-hint px-2.5 py-0.5 text-xs text-ink"
                            style={{ backgroundColor: 'var(--surface-hint)' }}
                          >
                            {TRIGGER_LABELS[trigger]}
                          </span>
                        ))}
                        {entry.tools.map((tool) => (
                          <span
                            key={`tl-${tool}`}
                            className="rounded-full border border-accent-calm px-2.5 py-0.5 text-xs text-ink"
                            style={{ backgroundColor: 'var(--surface-calm)' }}
                          >
                            {TOOL_LABELS[tool]}
                          </span>
                        ))}
                      </div>

                      {entry.note && (
                        <p className="mt-2 text-xs text-muted">{entry.note}</p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted">
                  No reset entries saved yet. Your last 8 entries will display
                  here and automatically populate the printed One-Page Playbook.
                </p>
              )}
            </CalmCard>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 4: PRIVACY & PIN                                              */}
        {/* ================================================================= */}
        {activeTab === 'privacy' && (
          <div className="calm-fade-in space-y-6">
            {/* Optional Remote AI Proxy URL */}
            <CalmCard padding="lg" tactile>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-ink">
                  Optional Remote AI Proxy URL
                </h2>
                <span
                  className="rounded-full border px-3 py-1 text-xs font-medium text-ink"
                  style={{
                    borderColor: settings.aiProxyUrl
                      ? 'var(--accent-buddy)'
                      : 'var(--accent-calm)',
                    backgroundColor: settings.aiProxyUrl
                      ? 'var(--surface-buddy)'
                      : 'var(--surface-calm)',
                  }}
                >
                  {settings.aiProxyUrl
                    ? 'Remote Proxy Configured'
                    : '100% Offline Demo Mode'}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">
                Leave blank to keep AI Buddy in{' '}
                <strong className="font-medium text-ink">
                  100% offline demo mode
                </strong>
                . If you configure your own stateless AI proxy endpoint, remote
                calls are stateless with zero persistent logs or child
                profiling, and automatically fall back to offline mode when
                unavailable.
              </p>

              <form onSubmit={handleSaveProxyUrl} className="mt-4 space-y-3">
                <label htmlFor="ai-proxy-url-input" className="sr-only">
                  Optional remote AI proxy URL
                </label>
                <input
                  id="ai-proxy-url-input"
                  type="text"
                  inputMode="url"
                  value={proxyUrlDraft}
                  onChange={(e) => {
                    setProxyUrlDraft(e.target.value);
                    setProxyFeedback(null);
                  }}
                  placeholder="Leave blank for offline mode (or https://your-proxy.example/calm-turn)"
                  className="min-h-[48px] w-full rounded-2xl border border-hairline bg-elevated px-4 text-sm text-ink placeholder:text-muted"
                />

                <div className="flex flex-wrap gap-2.5">
                  <CalmButton
                    type="submit"
                    variant="surface"
                    size="sm"
                    accent="buddy"
                    label="Save Proxy URL"
                  />
                  {settings.aiProxyUrl && (
                    <CalmButton
                      type="button"
                      variant="subtle"
                      size="sm"
                      label="Switch to Offline Mode"
                      onClick={handleClearProxyUrl}
                    />
                  )}
                </div>
              </form>

              {proxyFeedback && (
                <p
                  role="status"
                  className="mt-3 rounded-2xl border px-3.5 py-2.5 text-sm text-ink"
                  style={{
                    borderColor:
                      proxyFeedback.tone === 'calm'
                        ? 'var(--accent-calm)'
                        : 'var(--accent-hint)',
                    backgroundColor:
                      proxyFeedback.tone === 'calm'
                        ? 'var(--surface-calm)'
                        : 'var(--surface-hint)',
                  }}
                >
                  {proxyFeedback.text}
                </p>
              )}
            </CalmCard>

            {/* Playbook Display Name (Optional, Local Only) */}
            <CalmCard padding="lg" tactile>
              <h2 className="font-display text-lg font-bold text-ink">
                Playbook Header Name (Optional)
              </h2>
              <p className="mt-1 text-sm text-muted">
                Optionally add a first name or nickname for the printed One-Page
                Reset Playbook. Stored only on this device.
              </p>
              <form
                onSubmit={handleSaveChildName}
                className="mt-4 flex flex-col gap-3 sm:flex-row"
              >
                <label htmlFor="child-name-input" className="sr-only">
                  Child first name or nickname for printed playbook
                </label>
                <input
                  id="child-name-input"
                  type="text"
                  maxLength={32}
                  value={childNameDraft}
                  onChange={(e) => {
                    setChildNameDraft(e.target.value);
                    setChildNameSaved(false);
                  }}
                  placeholder="Optional (e.g. Leo)"
                  className="min-h-[48px] flex-1 rounded-2xl border border-hairline bg-elevated px-4 text-sm text-ink placeholder:text-muted"
                />
                <CalmButton
                  type="submit"
                  variant="surface"
                  size="sm"
                  accent="calm"
                  label="Save Name"
                />
              </form>
              {childNameSaved && (
                <p
                  role="status"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm text-accent-calm"
                >
                  <CheckCircleIcon size={16} />
                  Saved locally for your printed playbook.
                </p>
              )}
            </CalmCard>

            {/* Change Parent PIN */}
            <CalmCard padding="lg" tactile>
              <h2 className="font-display text-lg font-bold text-ink">
                Change Parent PIN
              </h2>
              <p className="mt-1 text-sm text-muted">
                Used to unlock Parent Zone after the 2-second hold on the lock
                icon. Default PIN is{' '}
                <span className="tabular-nums font-semibold text-ink">
                  1234
                </span>
                .
              </p>

              <form onSubmit={handleUpdatePin} className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="new-pin-input"
                      className="mb-1.5 block text-xs font-medium text-muted"
                    >
                      New 4-Digit PIN
                    </label>
                    <input
                      id="new-pin-input"
                      type="password"
                      inputMode="numeric"
                      pattern="[0-9]{4}"
                      maxLength={4}
                      autoComplete="new-password"
                      value={pinDraft}
                      onChange={(e) => {
                        setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4));
                        setPinFeedback(null);
                      }}
                      placeholder="••••"
                      className="tabular-nums min-h-[48px] w-full rounded-2xl border border-hairline bg-elevated px-4 text-base tracking-[0.3em] text-ink placeholder:text-muted"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="confirm-pin-input"
                      className="mb-1.5 block text-xs font-medium text-muted"
                    >
                      Confirm 4-Digit PIN
                    </label>
                    <input
                      id="confirm-pin-input"
                      type="password"
                      inputMode="numeric"
                      pattern="[0-9]{4}"
                      maxLength={4}
                      autoComplete="new-password"
                      value={pinConfirmDraft}
                      onChange={(e) => {
                        setPinConfirmDraft(
                          e.target.value.replace(/\D/g, '').slice(0, 4)
                        );
                        setPinFeedback(null);
                      }}
                      placeholder="••••"
                      className="tabular-nums min-h-[48px] w-full rounded-2xl border border-hairline bg-elevated px-4 text-base tracking-[0.3em] text-ink placeholder:text-muted"
                    />
                  </div>
                </div>

                <CalmButton
                  type="submit"
                  variant="surface"
                  size="sm"
                  accent="audio"
                  label="Update PIN"
                />
              </form>

              {pinFeedback && (
                <p
                  role="status"
                  className="mt-3 rounded-2xl border px-3.5 py-2.5 text-sm text-ink"
                  style={{
                    borderColor:
                      pinFeedback.tone === 'calm'
                        ? 'var(--accent-calm)'
                        : 'var(--accent-hint)',
                    backgroundColor:
                      pinFeedback.tone === 'calm'
                        ? 'var(--surface-calm)'
                        : 'var(--surface-hint)',
                  }}
                >
                  {pinFeedback.text}
                </p>
              )}
            </CalmCard>

            {/* Local-Only Storage & Delete All Local Data */}
            <CalmCard padding="lg" tactile>
              <h2 className="font-display text-lg font-bold text-ink">
                Delete All Local Data
              </h2>
              <p className="mt-1 text-sm text-muted">
                Calm Station stores all preferences, whitelisted videos, local
                MP3 tracks, and reset logs strictly on this device. You can
                reset everything back to defaults at any time.
              </p>

              {deleteAllNotice && (
                <div
                  role="status"
                  className="mt-4 flex items-center gap-2 rounded-2xl border border-accent-calm px-4 py-3 text-sm text-ink"
                  style={{ backgroundColor: 'var(--surface-calm)' }}
                >
                  <CheckCircleIcon
                    size={18}
                    className="shrink-0 text-accent-calm"
                  />
                  <span>{deleteAllNotice}</span>
                </div>
              )}

              {!confirmDeleteAll ? (
                <div className="mt-4">
                  <CalmButton
                    variant="surface"
                    size="sm"
                    accent="hint"
                    hintGlow
                    icon={<TrashIcon size={18} />}
                    label="Delete All Local Data"
                    onClick={() => {
                      setDeleteAllNotice(null);
                      setConfirmDeleteAll(true);
                    }}
                  />
                </div>
              ) : (
                <div
                  role="region"
                  aria-label="Confirm delete all local data"
                  className="mt-4 rounded-2xl border border-accent-hint p-4"
                  style={{ backgroundColor: 'var(--surface-hint)' }}
                >
                  <p className="font-display text-sm font-bold text-ink">
                    Reset Calm Station on this device?
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    This will remove your saved reset logs, custom topics,
                    whitelisted videos, uploaded MP3 tracks, and restore the
                    default PIN (1234).
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <CalmButton
                      variant="solid"
                      size="sm"
                      accent="hint"
                      disabled={isDeletingAll}
                      label={
                        isDeletingAll ? 'Clearing...' : 'Confirm Delete'
                      }
                      onClick={handleConfirmDeleteAllData}
                    />
                    <CalmButton
                      variant="surface"
                      size="sm"
                      disabled={isDeletingAll}
                      label="Cancel"
                      onClick={() => setConfirmDeleteAll(false)}
                    />
                  </div>
                </div>
              )}
            </CalmCard>
          </div>
        )}
      </div>

      {/* Print-only single-page caregiver playbook */}
      <PlaybookPrintSheet settings={settings} resetLogs={resetLogs} />
    </>
  );
}
