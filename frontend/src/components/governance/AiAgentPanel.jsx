import { Bot } from "lucide-react";
import SectionHeader from "../common/SectionHeader";
import { EmptyState } from "../common/StateViews";
import { formatTimestamp } from "../../utils/formatters";

export default function AiAgentPanel({ logs }) {
  return (
    <div className="bg-panel border border-borderSubtle rounded-lg p-5">
      <SectionHeader
        title="AI Agent Activity Stream"
        subtitle="Autonomous diagnostics, forecasting & orchestration telemetry"
      />

      {logs.length === 0 ? (
        <EmptyState title="No recent agent activity" />
      ) : (
        <div className="space-y-3">
          {logs.map((log) => (
            <div
              key={log.id}
              className="p-3.5 rounded bg-obsidian border border-borderSubtle flex flex-col gap-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-mono font-semibold text-teal-300">
                    {log.agent}
                  </span>
                  <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    Target: {log.target}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
                  <span>Conf: {Math.round(log.confidence * 100)}%</span>
                  <span>{formatTimestamp(log.timestamp)}</span>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{log.action}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
