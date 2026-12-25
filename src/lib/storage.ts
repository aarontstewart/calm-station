import type {
  CuratedVideo,
  LocalAudioTrackMeta,
  NeuralVoiceName,
  ParentSettings,
  ResetLogEntry,
  ResetTool,
  ResetTrigger,
  SettleDuration,
  ThemeMode,
  TopicPack,
} from '../types/app';
import { clearAllAudioBlobs } from './audioStore';
import { clearTtsCache } from './ttsCache';

export const SETTINGS_STORAGE_KEY = 'calm-station-settings-v1';
export const LOGS_STORAGE_KEY = 'calm-station-reset-logs-v1';

const MAX_RESET_LOGS = 200;

export const BUILT_IN_TOPICS: TopicPack[] = [
  {
    id: 'vehicles',
    label: 'Vehicles',
    iconKey: 'vehicles',
    enabled: true,
    builtIn: true,
  },
  {
    id: 'space',
    label: 'Space',
    iconKey: 'space',
    enabled: true,
    builtIn: true,
  },
  {
    id: 'animals',
    label: 'Animals',
    iconKey: 'animals',
    enabled: true,
    builtIn: true,
  },
];

export const BUILT_IN_VIDEOS: CuratedVideo[] = [
  {
    id: 'scenery-slow-clouds',
    title: 'Slow Clouds',
    kind: 'scenery',
    sceneryId: 'slow-clouds',
    pairedSoundscape: 'soft-drift',
    subtitle: 'Soft drifting sky',
    builtIn: true,
  },
  {
    id: 'scenery-gentle-ocean',
    title: 'Gentle Ocean',
    kind: 'scenery',
    sceneryId: 'gentle-ocean',
    pairedSoundscape: 'ocean-waves',
    subtitle: 'Quiet rolling surf',
    builtIn: true,
  },
  {
    id: 'scenery-cabin-dusk',
    title: 'Cabin Dusk',
    kind: 'scenery',
    sceneryId: 'cabin-dusk',
    pairedSoundscape: 'warm-rain',
    subtitle: 'Warm evening window',
    builtIn: true,
  },
];

export const DEFAULT_SETTINGS: ParentSettings = {
  theme: 'evening',
  pin: '1234',
  volumeCeiling: 0.75,
  voiceRate: 0.92,
  neuralVoice: 'Sulafat',
  preferredBrowserVoice: '',
  visibleLanes: {
    listen: true,
    watch: true,
    buddy: true,
    play: true,
  },
  topics: BUILT_IN_TOPICS.map((t) => ({ ...t })),
  curatedVideos: BUILT_IN_VIDEOS.map((v) => ({ ...v })),
  localAudioTracks: [],
  aiProxyUrl: '',
  childName: '',
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function cloneDefaultSettings(): ParentSettings {
  return {
    ...DEFAULT_SETTINGS,
    visibleLanes: { ...DEFAULT_SETTINGS.visibleLanes },
    topics: DEFAULT_SETTINGS.topics.map((t) => ({ ...t })),
    curatedVideos: DEFAULT_SETTINGS.curatedVideos.map((v) => ({ ...v })),
    localAudioTracks: [],
  };
}

function isValidTheme(val: unknown): val is ThemeMode {
  return val === 'evening' || val === 'day';
}

function sanitizePin(val: unknown): string {
  if (typeof val === 'string' && /^\d{4}$/.test(val.trim())) {
    return val.trim();
  }
  return DEFAULT_SETTINGS.pin;
}

function sanitizeTopics(val: unknown): TopicPack[] {
  if (!Array.isArray(val) || val.length === 0) {
    return BUILT_IN_TOPICS.map((t) => ({ ...t }));
  }
  const valid: TopicPack[] = [];
  for (const item of val) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<TopicPack>;
    if (typeof obj.id !== 'string' || typeof obj.label !== 'string') continue;
    const label = obj.label.trim();
    if (!label) continue;
    const iconKey =
      obj.iconKey === 'vehicles' ||
      obj.iconKey === 'space' ||
      obj.iconKey === 'animals' ||
      obj.iconKey === 'custom'
        ? obj.iconKey
        : 'custom';
    valid.push({
      id: obj.id,
      label,
      iconKey,
      enabled: typeof obj.enabled === 'boolean' ? obj.enabled : true,
      builtIn: Boolean(obj.builtIn),
    });
  }
  return valid.length > 0 ? valid : BUILT_IN_TOPICS.map((t) => ({ ...t }));
}

function sanitizeVideos(val: unknown): CuratedVideo[] {
  if (!Array.isArray(val)) {
    return BUILT_IN_VIDEOS.map((v) => ({ ...v }));
  }
  const valid: CuratedVideo[] = [];
  for (const item of val) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<CuratedVideo>;
    if (typeof obj.id !== 'string' || typeof obj.title !== 'string') continue;
    const title = obj.title.trim();
    if (!title) continue;
    if (obj.kind === 'scenery') {
      const sceneryId =
        obj.sceneryId === 'slow-clouds' ||
        obj.sceneryId === 'gentle-ocean' ||
        obj.sceneryId === 'cabin-dusk'
          ? obj.sceneryId
          : 'slow-clouds';
      valid.push({
        id: obj.id,
        title,
        kind: 'scenery',
        sceneryId,
        pairedSoundscape: obj.pairedSoundscape,
        subtitle: typeof obj.subtitle === 'string' ? obj.subtitle : undefined,
        builtIn: Boolean(obj.builtIn),
      });
    } else if (obj.kind === 'youtube') {
      const safeEmbed =
        toSafeYouTubeEmbedUrl(obj.embedUrl ?? '') ??
        toSafeYouTubeEmbedUrl(obj.sourceUrl ?? '');
      if (!safeEmbed) continue;
      valid.push({
        id: obj.id,
        title,
        kind: 'youtube',
        embedUrl: safeEmbed,
        sourceUrl: typeof obj.sourceUrl === 'string' ? obj.sourceUrl : safeEmbed,
        subtitle: typeof obj.subtitle === 'string' ? obj.subtitle : undefined,
        builtIn: false,
      });
    }
  }
  return valid;
}

function sanitizeLocalTracks(val: unknown): LocalAudioTrackMeta[] {
  if (!Array.isArray(val)) return [];
  const valid: LocalAudioTrackMeta[] = [];
  for (const item of val) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<LocalAudioTrackMeta>;
    if (typeof obj.id !== 'string' || typeof obj.title !== 'string') continue;
    valid.push({
      id: obj.id,
      title: obj.title.trim() || 'Calm Track',
      fileName: typeof obj.fileName === 'string' ? obj.fileName : 'track.mp3',
      mimeType: typeof obj.mimeType === 'string' ? obj.mimeType : 'audio/mpeg',
      sizeBytes: typeof obj.sizeBytes === 'number' ? obj.sizeBytes : 0,
      addedAt:
        typeof obj.addedAt === 'string'
          ? obj.addedAt
          : new Date().toISOString(),
    });
  }
  return valid;
}

export function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;

  const schemeMeta = document.querySelector('meta[name="color-scheme"]');
  if (schemeMeta) {
    schemeMeta.setAttribute(
      'content',
      theme === 'day' ? 'light dark' : 'dark light'
    );
  }

  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute(
      'content',
      theme === 'day' ? '#F4F1EA' : '#1C2229'
    );
  }
}

export function loadSettings(): ParentSettings {
  if (typeof window === 'undefined') {
    return cloneDefaultSettings();
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return cloneDefaultSettings();

    const parsed = JSON.parse(raw) as Partial<ParentSettings> | null;
    if (!parsed || typeof parsed !== 'object') return cloneDefaultSettings();

    const visibleLanes = {
      listen:
        typeof parsed.visibleLanes?.listen === 'boolean'
          ? parsed.visibleLanes.listen
          : true,
      watch:
        typeof parsed.visibleLanes?.watch === 'boolean'
          ? parsed.visibleLanes.watch
          : true,
      buddy:
        typeof parsed.visibleLanes?.buddy === 'boolean'
          ? parsed.visibleLanes.buddy
          : true,
      play:
        typeof parsed.visibleLanes?.play === 'boolean'
          ? parsed.visibleLanes.play
          : true,
    };

    const validNeuralVoices = new Set<NeuralVoiceName>([
      'Sulafat',
      'Vindemiatrix',
      'Achernar',
      'Callirrhoe',
      'Algieba',
      'Enceladus',
    ]);
    const neuralVoice: NeuralVoiceName =
      typeof parsed.neuralVoice === 'string' &&
      validNeuralVoices.has(parsed.neuralVoice as NeuralVoiceName)
        ? (parsed.neuralVoice as NeuralVoiceName)
        : 'Sulafat';

    return {
      theme: isValidTheme(parsed.theme) ? parsed.theme : DEFAULT_SETTINGS.theme,
      pin: sanitizePin(parsed.pin),
      volumeCeiling:
        typeof parsed.volumeCeiling === 'number' &&
        Number.isFinite(parsed.volumeCeiling)
          ? clamp(parsed.volumeCeiling, 0.1, 1.0)
          : DEFAULT_SETTINGS.volumeCeiling,
      voiceRate:
        typeof parsed.voiceRate === 'number' &&
        Number.isFinite(parsed.voiceRate)
          ? clamp(parsed.voiceRate, 0.75, 1.05)
          : DEFAULT_SETTINGS.voiceRate,
      neuralVoice,
      preferredBrowserVoice:
        typeof parsed.preferredBrowserVoice === 'string'
          ? parsed.preferredBrowserVoice.trim()
          : '',
      visibleLanes,
      topics: sanitizeTopics(parsed.topics),
      curatedVideos: sanitizeVideos(parsed.curatedVideos),
      localAudioTracks: sanitizeLocalTracks(parsed.localAudioTracks),
      aiProxyUrl:
        typeof parsed.aiProxyUrl === 'string' ? parsed.aiProxyUrl.trim() : '',
      childName:
        typeof parsed.childName === 'string' ? parsed.childName.trim() : '',
    };
  } catch {
    return cloneDefaultSettings();
  }
}

export function saveSettings(settings: ParentSettings): void {
  applyThemeToDocument(settings.theme);
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota/storage errors in private browsing modes
  }
}

const VALID_TRIGGERS = new Set<ResetTrigger>([
  'loud-crowd',
  'travel',
  'routine-change',
  'tired',
  'hungry',
]);

const VALID_TOOLS = new Set<ResetTool>([
  'separate-room',
  'headphones',
  'listen',
  'watch',
  'buddy',
  'play',
]);

const VALID_DURATIONS = new Set<SettleDuration>(['5m', '15m', '30m+']);

export function loadResetLogs(): ResetLogEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOGS_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const entries: ResetLogEntry[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Partial<ResetLogEntry>;
      if (typeof obj.id !== 'string' || typeof obj.timestamp !== 'string') {
        continue;
      }
      const triggers = Array.isArray(obj.triggers)
        ? obj.triggers.filter((t): t is ResetTrigger =>
            VALID_TRIGGERS.has(t as ResetTrigger)
          )
        : [];
      const tools = Array.isArray(obj.tools)
        ? obj.tools.filter((t): t is ResetTool =>
            VALID_TOOLS.has(t as ResetTool)
          )
        : [];
      const settleTime: SettleDuration = VALID_DURATIONS.has(
        obj.settleTime as SettleDuration
      )
        ? (obj.settleTime as SettleDuration)
        : '15m';

      entries.push({
        id: obj.id,
        timestamp: obj.timestamp,
        triggers,
        tools,
        settleTime,
        note: typeof obj.note === 'string' ? obj.note : undefined,
      });
    }

    return entries.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  } catch {
    return [];
  }
}

export function addResetLog(
  entry: Omit<ResetLogEntry, 'id' | 'timestamp'> & {
    id?: string;
    timestamp?: string;
  }
): ResetLogEntry[] {
  const existing = loadResetLogs();
  const nextEntry: ResetLogEntry = {
    id:
      entry.id ??
      (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `reset-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
    timestamp: entry.timestamp ?? new Date().toISOString(),
    triggers: entry.triggers,
    tools: entry.tools,
    settleTime: entry.settleTime,
    note: entry.note?.trim() || undefined,
  };

  const updated = [nextEntry, ...existing].slice(0, MAX_RESET_LOGS);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage write errors
    }
  }
  return updated;
}

export async function clearAllLocalData(): Promise<void> {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
      window.localStorage.removeItem(LOGS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  await clearAllAudioBlobs();
  await clearTtsCache();
  applyThemeToDocument(DEFAULT_SETTINGS.theme);
}

const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_PATTERN.test(trimmed)) {
    return trimmed;
  }

  let url: URL;
  try {
    url = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    );
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  let candidate: string | null = null;

  if (host === 'youtu.be') {
    candidate = url.pathname.split('/').filter(Boolean)[0] ?? null;
  } else if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'youtube-nocookie.com'
  ) {
    const segments = url.pathname.split('/').filter(Boolean);
    if (segments[0] === 'watch') {
      candidate = url.searchParams.get('v');
    } else if (
      segments[0] === 'shorts' ||
      segments[0] === 'embed' ||
      segments[0] === 'live'
    ) {
      candidate = segments[1] ?? null;
    }
  }

  if (candidate && YOUTUBE_ID_PATTERN.test(candidate)) {
    return candidate;
  }
  return null;
}

export function toSafeYouTubeEmbedUrl(input: string): string | null {
  const videoId = extractYouTubeVideoId(input);
  if (!videoId) return null;
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&autoplay=0&playsinline=1&iv_load_policy=3`;
}
