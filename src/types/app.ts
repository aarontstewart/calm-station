export type ThemeMode = 'evening' | 'day';

export type KidLaneId = 'listen' | 'watch' | 'buddy' | 'play';

export type LaneId = 'home' | KidLaneId | 'parent';

export type FeelingId = 'too-loud' | 'tired' | 'mad' | 'okay';

export type EnergyLevel = 'too-loud' | 'medium' | 'calm';

export type BuddyMode = 'facts' | 'story' | 'tell-me' | 'wrap-up';

export type SoundscapeId =
  | 'warm-rain'
  | 'soft-drift'
  | 'ocean-waves'
  | 'quiet-chimes';

export type AccentKey = 'audio' | 'video' | 'buddy' | 'play' | 'calm' | 'hint';

export type ScenerySceneId = 'slow-clouds' | 'gentle-ocean' | 'cabin-dusk';

export interface CuratedVideo {
  id: string;
  title: string;
  kind: 'scenery' | 'youtube';
  sceneryId?: ScenerySceneId;
  pairedSoundscape?: SoundscapeId;
  embedUrl?: string;
  sourceUrl?: string;
  subtitle?: string;
  builtIn?: boolean;
}

export interface LocalAudioTrackMeta {
  id: string;
  title: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  addedAt: string;
}

export interface TopicPack {
  id: string;
  label: string;
  iconKey: 'vehicles' | 'space' | 'animals' | 'custom';
  enabled: boolean;
  builtIn?: boolean;
}

export type ResetTrigger =
  | 'loud-crowd'
  | 'travel'
  | 'routine-change'
  | 'tired'
  | 'hungry';

export type ResetTool =
  | 'separate-room'
  | 'headphones'
  | 'listen'
  | 'watch'
  | 'buddy'
  | 'play';

export type SettleDuration = '5m' | '15m' | '30m+';

export interface ResetLogEntry {
  id: string;
  timestamp: string;
  triggers: ResetTrigger[];
  tools: ResetTool[];
  settleTime: SettleDuration;
  note?: string;
}

export type NeuralVoiceName =
  | 'Sulafat'
  | 'Vindemiatrix'
  | 'Achernar'
  | 'Callirrhoe'
  | 'Algieba'
  | 'Enceladus';

export type VisibleLanesMap = Record<KidLaneId, boolean>;

export interface ParentSettings {
  theme: ThemeMode;
  pin: string;
  volumeCeiling: number;
  voiceRate: number;
  neuralVoice?: NeuralVoiceName;
  preferredBrowserVoice?: string;
  visibleLanes: VisibleLanesMap;
  topics: TopicPack[];
  curatedVideos: CuratedVideo[];
  localAudioTracks: LocalAudioTrackMeta[];
  aiProxyUrl: string;
  childName?: string;
}

export interface BuddyChoice {
  id: string;
  label: string;
  iconKey?: string;
  sceneKey?: BuddySceneKey;
  nextNodeId?: string;
}

export type BuddySceneKey =
  | 'pine-cabin'
  | 'snowy-path'
  | 'starry-night'
  | 'campfire'
  | 'owl'
  | 'vehicles'
  | 'space'
  | 'animals'
  | 'calm';

export type BuddyTurnAction =
  | 'start'
  | 'more'
  | 'simpler'
  | 'again'
  | 'new'
  | 'hint'
  | 'choice'
  | 'utterance';

export interface AITurnRequest {
  mode: BuddyMode;
  energy: EnergyLevel;
  topicId?: string;
  topicLabel?: string;
  userUtterance?: string;
  choiceId?: string;
  action?: BuddyTurnAction;
  turnIndex: number;
  previousText?: string;
  storyNodeId?: string;
}

export interface AITurnResponse {
  spokenText: string;
  displayTitle: string;
  displayCaption?: string;
  sceneKey: BuddySceneKey;
  choices?: BuddyChoice[];
  hintText?: string;
  storyNodeId?: string;
  isWrapUp?: boolean;
  source: 'offline' | 'remote';
}

export interface AIProvider {
  readonly id: 'offline' | 'remote';
  respond(request: AITurnRequest): Promise<AITurnResponse>;
}

export interface AudioPlaybackState {
  isPlaying: boolean;
  activeKind: 'none' | 'soundscape' | 'local';
  activeSoundscape: SoundscapeId | null;
  activeLocalTrackId: string | null;
  volumeCeiling: number;
  soundscapeVolume: number;
}
