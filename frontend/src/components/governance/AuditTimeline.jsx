import SectionHeader from "../common/SectionHeader";
import { EmptyState } from "../common/StateViews";
import { formatTimestamp } from "../../utils/formatters";

export default function AuditTimeline({ auditLogs }) {
  return (
    <div className="bg-panel border border-borderSubtle rounded-lg p-5">
      <SectionHeader
        title="Immutable Audit Timeline"
        subtitle="Chronological trace of human decisions, policy blocks & system events"
      />

      {auditLogs.length === 0 ? (
        <EmptyState title="No audit trail records" />
      ) : (
        <ol className="relative border-l border-slate-700 ml-2.5 space-y-5 my-2">
          {auditLogs.map((entry) => (
            <li key={entry.id} className="ml-5">
              <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full bg-cyan-500 border-2 border-obsidian" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-cyan-400">
                  {entry.actor}
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  {formatTimestamp(entry.timestamp)}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">{entry.summary}</p>
              <span className="inline-block mt-1 text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-obsidian border border-borderSubtle text-slate-400">
                {entry.type}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
