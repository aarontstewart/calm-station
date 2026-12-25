import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AgainIcon,
  BuddyIcon,
  EnergyIcon,
  FactsBookIcon,
  HintLanternIcon,
  HomeArrowIcon,
  MicIcon,
  MoreIcon,
  NewSparkIcon,
  SimplerIcon,
  StoryBookIcon,
  StorySceneArt,
  TellMeWaveIcon,
  TopicIcon,
  WrapUpIcon,
} from '../../components/icons';
import {
  CalmButton,
  CalmCard,
  LaneTile,
  SpeakerPill,
  VisualTimerBar,
} from '../../components/ui';
import { createAIProvider } from '../../lib/aiProvider';
import {
  playGentleHint,
  playSuccess,
  playTap,
  playWrapUp,
} from '../../lib/calmAudio';
import {
  setTooLoudPace,
  speak,
  stopSpeaking,
  subscribeSpeaking,
} from '../../lib/voice';
import type {
  AITurnRequest,
  AITurnResponse,
  BuddyChoice,
  BuddyMode,
  BuddyTurnAction,
  EnergyLevel,
  TopicPack,
} from '../../types/app';

export interface BuddyScreenProps {
  topics: TopicPack[];
  aiProxyUrl: string;
  defaultTooLoud: boolean;
  onGoHome: () => void;
}

type BuddyStep = 'hub' | 'turn';

interface SessionTurnRecord {
  mode: BuddyMode;
  response: AITurnResponse;
}

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
}

interface BrowserSpeechRecognitionResult {
  0: BrowserSpeechRecognitionAlternative;
  isFinal: boolean;
  length: number;
}

interface BrowserSpeechRecognitionEvent {
  results: ArrayLike<BrowserSpeechRecognitionResult>;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

const FALLBACK_TOPIC: TopicPack = {
  id: 'vehicles',
  label: 'Vehicles',
  iconKey: 'vehicles',
  enabled: true,
  builtIn: true,
};

const ENERGY_OPTIONS: Array<{
  level: EnergyLevel;
  label: string;
  greeting: string;
}> = [
  {
    level: 'too-loud',
    label: 'Too Loud',
    greeting: 'Slow and quiet. Pick a mode below.',
  },
  {
    level: 'medium',
    label: 'Medium',
    greeting: 'Calm pace ready. Pick a mode below.',
  },
  {
    level: 'calm',
    label: 'Calm',
    greeting: 'Ready for calm facts or a cozy story.',
  },
];

const HUB_PROMPT =
  'This is your calm facts and stories helper. Pick your pace, or pick Facts, Cozy Story, Just Tell Me, or Wrap Up.';

const MAX_LISTEN_MS = 8000;
const HOLD_RELEASE_THRESHOLD_MS = 320;

export const BuddyScreen: React.FC<BuddyScreenProps> = ({
  topics,
  aiProxyUrl,
  defaultTooLoud,
  onGoHome,
}) => {
  const enabledTopics = useMemo(() => {
    const active = topics.filter((t) => t.enabled);
    return active.length > 0 ? active : [FALLBACK_TOPIC];
  }, [topics]);

  const provider = useMemo(() => createAIProvider(aiProxyUrl), [aiProxyUrl]);

  // All session state stays strictly in React memory (never persisted)
  const [step, setStep] = useState<BuddyStep>('hub');
  const [energy, setEnergy] = useState<EnergyLevel>(
    defaultTooLoud ? 'too-loud' : 'medium'
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    () => enabledTopics[0].id
  );
  const [mode, setMode] = useState<BuddyMode>('facts');
  const [turnIndex, setTurnIndex] = useState<number>(0);
  const [response, setResponse] = useState<AITurnResponse | null>(null);
  const [sessionHistory, setSessionHistory] = useState<SessionTurnRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const [isSpeakingNow, setIsSpeakingNow] = useState<boolean>(false);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const listenTimeoutRef = useRef<number | null>(null);
  const pointerDownTimeRef = useRef<number>(0);
  const gotTranscriptRef = useRef<boolean>(false);
  const requestCounterRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(true);

  // Keep selectedTopicId synced if parent toggles topics off
  const activeTopic = useMemo(() => {
    return (
      enabledTopics.find((t) => t.id === selectedTopicId) ?? enabledTopics[0]
    );
  }, [enabledTopics, selectedTopicId]);

  useEffect(() => {
    if (defaultTooLoud) {
      setEnergy('too-loud');
    }
  }, [defaultTooLoud]);

  useEffect(() => {
    const unsubscribe = subscribeSpeaking((speaking) => {
      setIsSpeakingNow(speaking);
    });
    return unsubscribe;
  }, []);

  const clearListenTimer = useCallback(() => {
    if (listenTimeoutRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(listenTimeoutRef.current);
      listenTimeoutRef.current = null;
    }
  }, []);

  const stopListening = useCallback(
    (abort = false) => {
      clearListenTimer();
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      if (rec) {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        try {
          if (abort) {
            rec.abort();
          } else {
            rec.stop();
          }
        } catch {
          // Ignore browser speech stop errors
        }
      }
      setIsListening(false);
    },
    [clearListenTimer]
  );

  // Clean unmount: stop speech, stop mic, restore baseline pace, clear memory
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopListening(true);
      stopSpeaking();
      setTooLoudPace(defaultTooLoud);
      setSessionHistory([]);
      setResponse(null);
    };
  }, [defaultTooLoud, stopListening]);

  const runTurn = useCallback(
    async (
      nextMode: BuddyMode,
      action: BuddyTurnAction,
      overrides?: {
        turnIndex?: number;
        topic?: TopicPack;
        choiceId?: string;
        userUtterance?: string;
        storyNodeId?: string;
        previousText?: string;
        energyOverride?: EnergyLevel;
      }
    ) => {
      stopListening(true);
      setMicNote(null);
      setShowHint(false);

      const effectiveEnergy = overrides?.energyOverride ?? energy;
      const effectiveTopic = overrides?.topic ?? activeTopic;
      const effectiveTurnIndex = overrides?.turnIndex ?? turnIndex;

      const reqId = ++requestCounterRef.current;
      setIsLoading(true);
      setMode(nextMode);
      setStep('turn');

      const request: AITurnRequest = {
        mode: nextMode,
        energy: effectiveEnergy,
        topicId: effectiveTopic.id,
        topicLabel: effectiveTopic.label,
        action,
        turnIndex: effectiveTurnIndex,
        choiceId: overrides?.choiceId,
        userUtterance: overrides?.userUtterance,
        storyNodeId: overrides?.storyNodeId ?? response?.storyNodeId,
        previousText: overrides?.previousText ?? response?.spokenText,
      };

      try {
        const result = await provider.respond(request);
        if (!isMountedRef.current || reqId !== requestCounterRef.current) {
          return;
        }

        setResponse(result);
        setTurnIndex(effectiveTurnIndex);
        setSessionHistory((prev) => [
          ...prev.slice(-11),
          { mode: nextMode, response: result },
        ]);
        setIsLoading(false);

        if (result.isWrapUp || nextMode === 'wrap-up') {
          playWrapUp();
        } else if (action === 'choice' || action === 'utterance') {
          playSuccess();
        }

        speak(result.spokenText);
      } catch {
        if (!isMountedRef.current || reqId !== requestCounterRef.current) {
          return;
        }
        setIsLoading(false);
        playGentleHint();
        speak('Tap a button below.');
      }
    },
    [activeTopic, energy, provider, response, stopListening, turnIndex]
  );

  const handleSelectEnergy = useCallback((level: EnergyLevel, greeting: string) => {
    playTap();
    setEnergy(level);
    setTooLoudPace(level === 'too-loud');
    speak(greeting);
  }, []);

  const handleSelectTopic = useCallback(
    (topic: TopicPack) => {
      setSelectedTopicId(topic.id);
      if (step === 'turn' && mode === 'facts') {
        void runTurn('facts', 'start', { topic, turnIndex: 0 });
      }
    },
    [mode, runTurn, step]
  );

  const handleSelectMode = useCallback(
    (nextMode: BuddyMode) => {
      void runTurn(nextMode, 'start', {
        turnIndex: 0,
        storyNodeId: undefined,
        previousText: undefined,
      });
    },
    [runTurn]
  );

  const handleStoryChoice = useCallback(
    (choice: BuddyChoice) => {
      playTap();
      void runTurn('story', 'choice', {
        choiceId: choice.nextNodeId ?? choice.id,
        turnIndex: turnIndex + 1,
        storyNodeId: response?.storyNodeId,
      });
    },
    [response?.storyNodeId, runTurn, turnIndex]
  );

  const handleRevealHint = useCallback(() => {
    if (!response?.hintText) return;
    playGentleHint();
    setShowHint(true);
    speak(response.hintText);
  }, [response?.hintText]);

  const handleFollowUp = useCallback(
    (action: 'more' | 'simpler' | 'again' | 'new') => {
      if (action === 'again' && response?.spokenText) {
        speak(response.spokenText);
        return;
      }
      const nextIdx =
        action === 'more'
          ? turnIndex + 1
          : action === 'new'
            ? turnIndex + 2
            : turnIndex;

      void runTurn(mode, action, {
        turnIndex: nextIdx,
        storyNodeId: action === 'new' ? undefined : response?.storyNodeId,
        previousText: response?.spokenText,
      });
    },
    [mode, response, runTurn, turnIndex]
  );

  const handleWrapUp = useCallback(() => {
    void runTurn('wrap-up', 'start', {
      turnIndex: turnIndex + 1,
    });
  }, [runTurn, turnIndex]);

  const handleExitHome = useCallback(() => {
    stopListening(true);
    stopSpeaking();
    onGoHome();
  }, [onGoHome, stopListening]);

  const triggerMicFallback = useCallback(() => {
    stopListening(true);
    playGentleHint();
    setMicNote('Tap a button below');
    speak('Tap a button below');
  }, [stopListening]);

  const startPushToTalk = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      triggerMicFallback();
      return;
    }

    stopSpeaking();
    stopListening(true);
    setMicNote(null);
    gotTranscriptRef.current = false;

    try {
      const rec = new Ctor();
      rec.lang = 'en-US';
      rec.continuous = false;
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
        if (transcript) {
          gotTranscriptRef.current = true;
          stopListening(false);
          void runTurn(mode, 'utterance', {
            userUtterance: transcript,
            turnIndex: turnIndex + 1,
          });
        }
      };

      rec.onerror = () => {
        if (!gotTranscriptRef.current) {
          triggerMicFallback();
        }
      };

      rec.onend = () => {
        clearListenTimer();
        recognitionRef.current = null;
        setIsListening(false);
      };

      recognitionRef.current = rec;
      setIsListening(true);
      playTap();
      rec.start();

      // Safety cap so microphone can never remain open
      if (typeof window !== 'undefined') {
        listenTimeoutRef.current = window.setTimeout(() => {
          stopListening(false);
        }, MAX_LISTEN_MS);
      }
    } catch {
      triggerMicFallback();
    }
  }, [
    clearListenTimer,
    mode,
    runTurn,
    stopListening,
    triggerMicFallback,
    turnIndex,
  ]);

  const handleTalkPointerDown = useCallback(() => {
    pointerDownTimeRef.current = Date.now();
    if (isListening) {
      stopListening(false);
      return;
    }
    startPushToTalk();
  }, [isListening, startPushToTalk, stopListening]);

  const handleTalkPointerUp = useCallback(() => {
    if (!isListening) return;
    const heldMs = Date.now() - pointerDownTimeRef.current;
    // Push-to-hold release stops listening cleanly; quick tap stays active for one short phrase
    if (heldMs >= HOLD_RELEASE_THRESHOLD_MS) {
      stopListening(false);
    }
  }, [isListening, stopListening]);

  const handleTalkKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (isListening) {
          stopListening(false);
        } else {
          startPushToTalk();
        }
      }
    },
    [isListening, startPushToTalk, stopListening]
  );

  // Gentle 5-dot visual rhythm indicator (no countdown pressure)
  const rhythmProgress = Math.min(1, ((sessionHistory.length - 1) % 5 + 1) / 5);

  // -------------------------------------------------------------------------
  // STEP 1 (Unified Hub): Energy Check + 4 Mode Tiles + Enabled Topic Chips
  // Strictly <= 2 taps from Home: Home -> AI Buddy -> Mode -> Active Turn
  // -------------------------------------------------------------------------
  if (step === 'hub') {
    return (
      <section
        aria-label="AI Buddy hub"
        className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-4 sm:px-6 sm:py-5 calm-fade-in"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="flex h-14 w-14 items-center justify-center rounded-2xl border border-hairline"
              style={{ backgroundColor: 'var(--surface-buddy)' }}
              aria-hidden="true"
            >
              <BuddyIcon size={32} className="text-accent-buddy" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                AI Buddy
              </h1>
              <p className="text-sm text-muted">Story &amp; fact helper</p>
            </div>
          </div>

          <SpeakerPill
            text={HUB_PROMPT}
            label="Listen"
            accent="buddy"
            active={isSpeakingNow}
            size="lg"
          />
        </div>

        {/* Energy Check: 3 tactile icon tiles pre-selected from defaultTooLoud */}
        <div
          role="group"
          aria-label="Pace check"
          className="grid grid-cols-3 gap-2.5 sm:gap-4"
        >
          {ENERGY_OPTIONS.map((option) => {
            const isSelected = energy === option.level;
            return (
              <button
                key={option.level}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectEnergy(option.level, option.greeting)}
                className={[
                  'calm-press calm-transition flex min-h-[80px] md:min-h-[96px] w-full flex-col items-center justify-center gap-1.5 sm:gap-2 rounded-3xl border border-b-4 px-2 py-3 sm:px-4 sm:py-4 text-center text-ink cursor-pointer select-none focus-visible:outline-none',
                  isSelected
                    ? 'border-accent-buddy border-b-lip-buddy bg-elevated'
                    : 'border-hairline border-b-lip-card bg-card hover:bg-elevated',
                ].join(' ')}
                style={
                  isSelected
                    ? { backgroundColor: 'var(--surface-buddy)' }
                    : undefined
                }
              >
                <EnergyIcon
                  level={option.level}
                  size={34}
                  className="shrink-0 text-accent-buddy"
                />
                <span className="font-display text-base font-bold leading-tight sm:text-lg">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* 2x2 Giant Mode Tiles */}
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
          <LaneTile
            label="Facts"
            accent="buddy"
            icon={<FactsBookIcon size={44} />}
            onClick={() => handleSelectMode('facts')}
            ariaLabel={`Facts about ${activeTopic.label}`}
          />
          <LaneTile
            label="Cozy Story"
            accent="buddy"
            icon={<StoryBookIcon size={44} />}
            onClick={() => handleSelectMode('story')}
            ariaLabel="Cozy Story"
          />
          <LaneTile
            label="Just Tell Me"
            accent="buddy"
            icon={<TellMeWaveIcon size={44} />}
            onClick={() => handleSelectMode('tell-me')}
            ariaLabel="Just Tell Me"
          />
          <LaneTile
            label="Wrap Up"
            accent="calm"
            icon={<WrapUpIcon size={44} />}
            onClick={() => handleSelectMode('wrap-up')}
            ariaLabel="Wrap Up"
          />
        </div>

        {/* Clean horizontal row of enabled Facts topics */}
        <div
          aria-label="Facts topics"
          className="flex flex-wrap items-center gap-2.5 sm:gap-3"
        >
          {enabledTopics.map((topic) => {
            const isSelected = activeTopic.id === topic.id;
            return (
              <CalmButton
                key={topic.id}
                variant={isSelected ? 'solid' : 'surface'}
                accent="buddy"
                size="md"
                selected={isSelected}
                onClick={() => handleSelectTopic(topic)}
                icon={<TopicIcon topic={topic.iconKey} size={26} />}
                label={topic.label}
                aria-pressed={isSelected}
              />
            );
          })}
        </div>
      </section>
    );
  }

  // -------------------------------------------------------------------------
  // STEP 2: Active Buddy Turn View
  // -------------------------------------------------------------------------
  const isWrapUpTurn = Boolean(response?.isWrapUp || mode === 'wrap-up');

  return (
    <section
      aria-label="AI Buddy session"
      className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-4 sm:px-6 sm:py-6 calm-fade-in"
    >
      {/* Calm Header Bar: Mode switch + soft progress dots */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CalmButton
          variant="surface"
          accent="buddy"
          size="md"
          onClick={() => {
            stopListening(true);
            stopSpeaking();
            setStep('hub');
          }}
          icon={<BuddyIcon size={24} />}
          label="Modes"
          aria-label="Back to Buddy modes"
        />

        {!isWrapUpTurn && (
          <div className="flex items-center">
            <VisualTimerBar
              progress={rhythmProgress}
              variant="dots"
              dotCount={5}
              accent="buddy"
              className="w-auto"
            />
          </div>
        )}
      </div>

      {/* Topic Switch Row when browsing Facts */}
      {mode === 'facts' && !isWrapUpTurn && (
        <div
          aria-label="Switch topic"
          className="flex flex-wrap items-center gap-2.5"
        >
          {enabledTopics.map((topic) => {
            const isSelected = activeTopic.id === topic.id;
            return (
              <CalmButton
                key={topic.id}
                variant={isSelected ? 'solid' : 'surface'}
                accent="buddy"
                size="md"
                selected={isSelected}
                onClick={() => handleSelectTopic(topic)}
                icon={<TopicIcon topic={topic.iconKey} size={24} />}
                label={topic.label}
                aria-pressed={isSelected}
              />
            );
          })}
        </div>
      )}

      {/* Top Illustrated Turn Card */}
      <CalmCard
        accent={isWrapUpTurn ? 'calm' : 'buddy'}
        padding="md"
        className="flex flex-col gap-4"
      >
        <div
          className="relative overflow-hidden rounded-2xl border border-hairline bg-elevated"
          aria-hidden="true"
        >
          <StorySceneArt
            scene={response?.sceneKey ?? 'calm'}
            className="h-44 w-full sm:h-56"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
              {isLoading
                ? 'One Moment'
                : (response?.displayTitle ?? 'Calm Helper')}
            </h2>
            {response?.displayCaption && !isLoading && (
              <p className="text-sm text-muted">{response.displayCaption}</p>
            )}
          </div>

          <SpeakerPill
            text={response?.spokenText ?? 'Tap a button below.'}
            label="Listen"
            accent={isWrapUpTurn ? 'calm' : 'buddy'}
            active={isSpeakingNow}
            size="lg"
          />
        </div>

        {isLoading ? (
          <div
            className="calm-breathe rounded-2xl border border-hairline bg-elevated px-4 py-4 text-base text-muted"
            role="status"
            aria-live="polite"
          >
            Getting a calm answer...
          </div>
        ) : (
          <p
            className="text-lg leading-relaxed text-ink sm:text-xl"
            aria-live="polite"
          >
            {response?.spokenText}
          </p>
        )}

        {/* Revealed Hint Banner (Just Tell Me) */}
        {showHint && response?.hintText && !isWrapUpTurn && (
          <div
            className="calm-fade-in flex items-center gap-3 rounded-2xl border border-accent-hint px-4 py-3 text-base text-ink"
            style={{ backgroundColor: 'var(--surface-hint)' }}
            aria-live="polite"
          >
            <HintLanternIcon
              size={28}
              className="shrink-0 text-accent-hint"
            />
            <span>{response.hintText}</span>
          </div>
        )}
      </CalmCard>

      {/* WRAP UP: Predictable calm closing card + Home button */}
      {isWrapUpTurn ? (
        <div className="flex flex-col items-center gap-4 pt-2">
          <CalmButton
            variant="solid"
            accent="calm"
            size="xl"
            onClick={handleExitHome}
            icon={<HomeArrowIcon size={30} />}
            label="Home"
            className="w-full max-w-sm min-h-[84px] md:min-h-[96px]"
          />
        </div>
      ) : (
        <>
          {/* COZY STORY: 2 Big Illustrated Choice Cards (>= 84px tall) */}
          {mode === 'story' && response?.choices && response.choices.length > 0 && (
            <div
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
              role="group"
              aria-label="Story choices"
            >
              {response.choices.slice(0, 2).map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleStoryChoice(choice)}
                  className="calm-press calm-transition flex min-h-[88px] md:min-h-[104px] w-full items-center gap-4 rounded-3xl border border-accent-buddy border-b-4 border-b-lip-buddy bg-card px-4 py-3 text-left text-ink hover:bg-elevated disabled:opacity-50"
                >
                  <div
                    className="h-16 w-20 shrink-0 overflow-hidden rounded-2xl border border-hairline bg-elevated"
                    aria-hidden="true"
                  >
                    <StorySceneArt
                      scene={choice.sceneKey ?? response.sceneKey}
                      className="h-full w-full"
                    />
                  </div>
                  <span className="font-display text-xl font-bold text-ink">
                    {choice.label}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* JUST TELL ME: Big Hint Button */}
          {mode === 'tell-me' && response?.hintText && (
            <CalmButton
              variant="surface"
              accent="hint"
              size="lg"
              hintGlow={showHint}
              onClick={handleRevealHint}
              icon={<HintLanternIcon size={30} />}
              label="Hint"
              className="w-full min-h-[76px] md:min-h-[88px]"
            />
          )}

          {/* GIANT TACTILE PUSH-TO-TALK BUTTON (Never always-on) */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onPointerDown={handleTalkPointerDown}
              onPointerUp={handleTalkPointerUp}
              onPointerCancel={() => {
                if (isListening) stopListening(false);
              }}
              onKeyDown={handleTalkKeyDown}
              disabled={isLoading}
              aria-pressed={isListening}
              aria-label={
                isListening
                  ? 'Listening. Release or tap to stop.'
                  : 'Hold or tap to talk'
              }
              className={[
                'calm-press calm-transition flex min-h-[80px] md:min-h-[96px] w-full items-center justify-center gap-4 rounded-3xl border border-b-4 px-6 py-4 font-display text-xl font-bold sm:text-2xl disabled:opacity-50',
                isListening
                  ? 'border-accent-calm border-b-lip-calm bg-accent-calm text-on-accent'
                  : 'border-accent-buddy border-b-lip-buddy bg-accent-buddy text-on-accent',
              ].join(' ')}
            >
              <MicIcon size={34} className="shrink-0" />
              <span>{isListening ? 'Listening' : 'Talk'}</span>
            </button>

            {micNote && (
              <p
                className="text-sm font-medium text-muted"
                role="status"
                aria-live="polite"
              >
                {micNote}
              </p>
            )}
          </div>

          {/* 4 SIMPLE ICON PILLS: More / Simpler / Again / New */}
          <div
            className="grid grid-cols-2 gap-3 sm:grid-cols-4"
            role="group"
            aria-label="Reply actions"
          >
            <CalmButton
              variant="surface"
              accent="buddy"
              size="lg"
              disabled={isLoading}
              onClick={() => handleFollowUp('more')}
              icon={<MoreIcon size={26} />}
              label="More"
              className="w-full min-h-[72px]"
            />
            <CalmButton
              variant="surface"
              accent="buddy"
              size="lg"
              disabled={isLoading}
              onClick={() => handleFollowUp('simpler')}
              icon={<SimplerIcon size={26} />}
              label="Simpler"
              className="w-full min-h-[72px]"
            />
            <CalmButton
              variant="surface"
              accent="buddy"
              size="lg"
              disabled={isLoading}
              onClick={() => handleFollowUp('again')}
              icon={<AgainIcon size={26} />}
              label="Again"
              className="w-full min-h-[72px]"
            />
            <CalmButton
              variant="surface"
              accent="buddy"
              size="lg"
              disabled={isLoading}
              onClick={() => handleFollowUp('new')}
              icon={<NewSparkIcon size={26} />}
              label="New"
              className="w-full min-h-[72px]"
            />
          </div>

          {/* Predictable 1-tap Exit Ramp */}
          <div className="flex justify-center pt-1">
            <CalmButton
              variant="subtle"
              accent="calm"
              size="md"
              disabled={isLoading}
              onClick={handleWrapUp}
              icon={<WrapUpIcon size={24} />}
              label="Wrap Up"
              className="min-h-[72px] px-8"
            />
          </div>
        </>
      )}
    </section>
  );
};
