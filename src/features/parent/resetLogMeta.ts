import type {
  KidLaneId,
  ResetLogEntry,
  ResetTool,
  ResetTrigger,
  SettleDuration,
} from '../../types/app';

export interface OptionMeta<T extends string> {
  id: T;
  label: string;
}

export const RESET_TRIGGER_OPTIONS: OptionMeta<ResetTrigger>[] = [
  { id: 'loud-crowd', label: 'Loud crowd' },
  { id: 'travel', label: 'Travel' },
  { id: 'routine-change', label: 'Routine change' },
  { id: 'tired', label: 'Tired' },
  { id: 'hungry', label: 'Hungry' },
];

export const RESET_TOOL_OPTIONS: OptionMeta<ResetTool>[] = [
  { id: 'separate-room', label: 'Separate room' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'listen', label: 'Listen' },
  { id: 'watch', label: 'Watch' },
  { id: 'buddy', label: 'AI Buddy' },
  { id: 'play', label: 'Play' },
];

export const SETTLE_DURATION_OPTIONS: OptionMeta<SettleDuration>[] = [
  { id: '5m', label: '5m' },
  { id: '15m', label: '15m' },
  { id: '30m+', label: '30m+' },
];

export const TRIGGER_LABELS: Record<ResetTrigger, string> = {
  'loud-crowd': 'Loud crowd',
  travel: 'Travel',
  'routine-change': 'Routine change',
  tired: 'Tired',
  hungry: 'Hungry',
};

export const TOOL_LABELS: Record<ResetTool, string> = {
  'separate-room': 'Separate room',
  headphones: 'Headphones',
  listen: 'Listen',
  watch: 'Watch',
  buddy: 'AI Buddy',
  play: 'Play',
};

export const LANE_LABELS: Record<KidLaneId, string> = {
  listen: 'Listen',
  watch: 'Watch',
  buddy: 'AI Buddy',
  play: 'Play',
};

export interface CountStat<T extends string> {
  id: T;
  label: string;
  count: number;
}

export interface ResetLogSummary {
  totalEntries: number;
  topTools: CountStat<ResetTool>[];
  topTriggers: CountStat<ResetTrigger>[];
  mostCommonSettle: SettleDuration | null;
}

export function summarizeResetLogs(logs: ResetLogEntry[]): ResetLogSummary {
  const toolCounts = new Map<ResetTool, number>();
  const triggerCounts = new Map<ResetTrigger, number>();
  const settleCounts = new Map<SettleDuration, number>();

  for (const entry of logs) {
    for (const tool of entry.tools) {
      toolCounts.set(tool, (toolCounts.get(tool) ?? 0) + 1);
    }
    for (const trigger of entry.triggers) {
      triggerCounts.set(trigger, (triggerCounts.get(trigger) ?? 0) + 1);
    }
    settleCounts.set(
      entry.settleTime,
      (settleCounts.get(entry.settleTime) ?? 0) + 1
    );
  }

  const topTools: CountStat<ResetTool>[] = Array.from(toolCounts.entries())
    .map(([id, count]) => ({ id, label: TOOL_LABELS[id], count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const topTriggers: CountStat<ResetTrigger>[] = Array.from(
    triggerCounts.entries()
  )
    .map(([id, count]) => ({ id, label: TRIGGER_LABELS[id], count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  let mostCommonSettle: SettleDuration | null = null;
  let maxSettleCount = 0;
  for (const [duration, count] of settleCounts.entries()) {
    if (count > maxSettleCount) {
      maxSettleCount = count;
      mostCommonSettle = duration;
    }
  }

  return {
    totalEntries: logs.length,
    topTools,
    topTriggers,
    mostCommonSettle,
  };
}

export function formatResetTimestamp(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  return parsed.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatShortDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
