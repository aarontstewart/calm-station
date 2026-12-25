import type { KidLaneId, ParentSettings, ResetLogEntry } from '../../types/app';
import {
  formatShortDate,
  LANE_LABELS,
  summarizeResetLogs,
  TOOL_LABELS,
  TRIGGER_LABELS,
} from './resetLogMeta';

export interface PlaybookPrintSheetProps {
  settings: ParentSettings;
  resetLogs: ResetLogEntry[];
}

const LANE_ORDER: KidLaneId[] = ['listen', 'watch', 'buddy', 'play'];

export function PlaybookPrintSheet({
  settings,
  resetLogs,
}: PlaybookPrintSheetProps) {
  const summary = summarizeResetLogs(resetLogs);
  const recentEntries = resetLogs.slice(0, 8);
  const enabledLanes = LANE_ORDER.filter((lane) => settings.visibleLanes[lane]);
  const enabledTopics = settings.topics.filter((topic) => topic.enabled);
  const printedDate = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const volumePercent = Math.round(settings.volumeCeiling * 100);
  const childHeading = settings.childName?.trim()
    ? `${settings.childName.trim()}'s One-Page Reset Playbook`
    : 'Calm Station — One-Page Reset Playbook';

  return (
    <section
      aria-label="Printable One-Page Reset Playbook"
      className="print-only mx-auto max-w-[7.2in] text-[#2B303A]"
    >
      {/* Header */}
      <header className="mb-4 flex items-end justify-between border-b border-[#CEC5B4] pb-3">
        <div>
          <p className="text-[10px] font-semibold tracking-wider text-[#666F7A] uppercase">
            Calm Station Caregiver Reference
          </p>
          <h1 className="font-display mt-0.5 text-xl font-bold text-[#2B303A]">
            {childHeading}
          </h1>
        </div>
        <div className="text-right text-xs text-[#666F7A]">
          <p className="tabular-nums">Updated {printedDate}</p>
          <p>Local-only notes — stays on this device</p>
        </div>
      </header>

      {/* Quick 3-Step Quiet-Room Reset Checklist */}
      <div className="print-card mb-3.5 p-3.5">
        <h2 className="font-display mb-2 text-sm font-bold text-[#2B303A]">
          Quick 3-Step Quiet-Room Reset Checklist
        </h2>
        <ol className="grid grid-cols-3 gap-3 text-xs leading-snug text-[#2B303A]">
          <li className="rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] p-2.5">
            <span className="font-display block font-bold text-[#5E7D69]">
              1. Lower sensory input
            </span>
            Move to a quieter room, dim bright overhead lights, and offer soft
            headphones if helpful.
          </li>
          <li className="rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] p-2.5">
            <span className="font-display block font-bold text-[#53718D]">
              2. Offer one familiar lane
            </span>
            Open Calm Station and invite one favorite activity below. Keep
            choices simple—no rushing or quizzing.
          </li>
          <li className="rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] p-2.5">
            <span className="font-display block font-bold text-[#716B8A]">
              3. Hold steady &amp; unhurried
            </span>
            Use a slow, calm voice and allow{' '}
            <span className="tabular-nums font-medium">
              {summary.mostCommonSettle ?? '5–15m'}
            </span>{' '}
            to settle before transitioning back.
          </li>
        </ol>
      </div>

      {/* Preferred Sensory Settings */}
      <div className="print-card mb-3.5 p-3.5">
        <h2 className="font-display mb-2 text-sm font-bold text-[#2B303A]">
          Preferred Sensory Settings
        </h2>
        <div className="grid grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] p-2">
            <p className="text-[10px] font-medium text-[#666F7A] uppercase">
              Theme
            </p>
            <p className="mt-0.5 font-semibold text-[#2B303A]">
              {settings.theme === 'evening' ? 'Evening Calm' : 'Day Calm'}
            </p>
          </div>
          <div className="rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] p-2">
            <p className="text-[10px] font-medium text-[#666F7A] uppercase">
              Volume Ceiling
            </p>
            <p className="tabular-nums mt-0.5 font-semibold text-[#2B303A]">
              {volumePercent}% soft max
            </p>
          </div>
          <div className="rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] p-2">
            <p className="text-[10px] font-medium text-[#666F7A] uppercase">
              Voice Speed
            </p>
            <p className="tabular-nums mt-0.5 font-semibold text-[#2B303A]">
              {settings.voiceRate.toFixed(2)}× pace
            </p>
          </div>
          <div className="rounded-lg border border-[#D8D1C4] bg-[#FAF8F4] p-2">
            <p className="text-[10px] font-medium text-[#666F7A] uppercase">
              Active Lanes
            </p>
            <p className="mt-0.5 font-semibold text-[#2B303A]">
              {enabledLanes.length > 0
                ? enabledLanes.map((l) => LANE_LABELS[l]).join(', ')
                : 'None selected'}
            </p>
          </div>
        </div>
      </div>

      {/* Topics & Whitelisted Media + Top Tools & Common Triggers */}
      <div className="mb-3.5 grid grid-cols-2 gap-3.5">
        <div className="print-card p-3.5">
          <h2 className="font-display mb-2 text-sm font-bold text-[#2B303A]">
            Special Interests &amp; Safe Media
          </h2>
          <div className="mb-2.5">
            <p className="text-[10px] font-semibold text-[#666F7A] uppercase">
              Favorite Topics
            </p>
            <p className="mt-1 text-xs text-[#2B303A]">
              {enabledTopics.length > 0
                ? enabledTopics.map((t) => t.label).join(' · ')
                : 'No topics enabled yet'}
            </p>
          </div>
          <div className="mb-2">
            <p className="text-[10px] font-semibold text-[#666F7A] uppercase">
              Whitelisted Calm Videos ({settings.curatedVideos.length})
            </p>
            <ul className="mt-1 space-y-0.5 text-xs text-[#2B303A]">
              {settings.curatedVideos.slice(0, 6).map((video) => (
                <li key={video.id} className="flex justify-between gap-2">
                  <span className="truncate font-medium">{video.title}</span>
                  <span className="shrink-0 text-[10px] text-[#666F7A]">
                    {video.kind === 'scenery' ? 'Offline Scene' : 'Safe YouTube'}
                  </span>
                </li>
              ))}
              {settings.curatedVideos.length > 6 && (
                <li className="text-[10px] text-[#666F7A]">
                  +{settings.curatedVideos.length - 6} more saved in Watch
                </li>
              )}
            </ul>
          </div>
          {settings.localAudioTracks.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-[#666F7A] uppercase">
                Local Offline Audio ({settings.localAudioTracks.length})
              </p>
              <p className="mt-0.5 text-xs text-[#2B303A]">
                {settings.localAudioTracks
                  .slice(0, 4)
                  .map((track) => track.title)
                  .join(' · ')}
              </p>
            </div>
          )}
        </div>

        <div className="print-card p-3.5">
          <h2 className="font-display mb-2 text-sm font-bold text-[#2B303A]">
            What Helps Most (From {summary.totalEntries} Local{' '}
            {summary.totalEntries === 1 ? 'Entry' : 'Entries'})
          </h2>
          <div className="mb-2.5">
            <p className="text-[10px] font-semibold text-[#666F7A] uppercase">
              Top Calming Tools
            </p>
            {summary.topTools.length > 0 ? (
              <ul className="mt-1 space-y-0.5 text-xs text-[#2B303A]">
                {summary.topTools.slice(0, 4).map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>{item.label}</span>
                    <span className="tabular-nums font-semibold text-[#5E7D69]">
                      {item.count}×
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-xs text-[#666F7A]">
                Log a few resets to highlight preferred tools here.
              </p>
            )}
          </div>
          <div>
            <p className="text-[10px] font-semibold text-[#666F7A] uppercase">
              Common Triggers
            </p>
            {summary.topTriggers.length > 0 ? (
              <ul className="mt-1 space-y-0.5 text-xs text-[#2B303A]">
                {summary.topTriggers.slice(0, 4).map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>{item.label}</span>
                    <span className="tabular-nums font-semibold text-[#9F8354]">
                      {item.count}×
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-xs text-[#666F7A]">
                No trigger patterns logged yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Reset Log Table */}
      <div className="print-card p-3.5">
        <h2 className="font-display mb-2 text-sm font-bold text-[#2B303A]">
          Recent Reset Log
        </h2>
        {recentEntries.length > 0 ? (
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#CEC5B4] text-[10px] text-[#666F7A] uppercase">
                <th className="py-1.5 pr-2 font-semibold">Date</th>
                <th className="py-1.5 pr-2 font-semibold">Triggers</th>
                <th className="py-1.5 pr-2 font-semibold">Tools Used</th>
                <th className="py-1.5 text-right font-semibold">Settle</th>
              </tr>
            </thead>
            <tbody>
              {recentEntries.map((entry) => (
                <tr
                  key={entry.id}
                  className="border-b border-[#D8D1C4] last:border-b-0"
                >
                  <td className="tabular-nums whitespace-nowrap py-1.5 pr-2 text-[#666F7A]">
                    {formatShortDate(entry.timestamp)}
                  </td>
                  <td className="py-1.5 pr-2 text-[#2B303A]">
                    {entry.triggers.length > 0
                      ? entry.triggers.map((t) => TRIGGER_LABELS[t]).join(', ')
                      : '—'}
                  </td>
                  <td className="py-1.5 pr-2 text-[#2B303A]">
                    {entry.tools.length > 0
                      ? entry.tools.map((t) => TOOL_LABELS[t]).join(', ')
                      : '—'}
                    {entry.note ? ` (${entry.note})` : ''}
                  </td>
                  <td className="tabular-nums whitespace-nowrap py-1.5 text-right font-semibold text-[#2B303A]">
                    {entry.settleTime}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-xs text-[#666F7A]">
            No reset entries logged yet. Use the 10-Second Reset Log in Parent
            Zone to track triggers, tools, and settle times locally.
          </p>
        )}
      </div>
    </section>
  );
}
