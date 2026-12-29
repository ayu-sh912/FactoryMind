import { CheckCircle2, BellRing } from "lucide-react";
import SectionHeader from "../common/SectionHeader";
import StatusBadge from "../common/StatusBadge";
import { EmptyState } from "../common/StateViews";
import { formatTimestamp } from "../../utils/formatters";

export default function AlertsPanel({ alerts, onAcknowledge }) {
  return (
    <div className="bg-panel border border-borderSubtle rounded-lg p-5 flex flex-col h-full">
      <SectionHeader
        title="Alerts & Anomalies"
        subtitle="Threshold breaches & predictive fault triggers"
        rightSlot={
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400">
            <BellRing className="w-3.5 h-3.5 text-amber-400" />
            {alerts.filter((a) => !a.acknowledged).length} Active
          </span>
        }
      />

      {alerts.length === 0 ? (
        <EmptyState title="No active anomalies" description="All workcells operating within policy envelopes." />
      ) : (
        <div className="space-y-3 overflow-y-auto max-h-72 pr-1">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-3 rounded border transition-colors ${
                alert.acknowledged
                  ? "bg-obsidian/50 border-borderSubtle opacity-70"
                  : "bg-obsidian border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-cyan-400">
                    {alert.machineId}
                  </span>
                  <StatusBadge status={alert.severity} />
                </div>
                <span className="text-[11px] font-mono text-slate-500">
                  {formatTimestamp(alert.timestamp)}
                </span>
              </div>

              <p className="text-xs font-medium text-slate-200 mt-1.5">{alert.title}</p>

              <div className="flex items-center justify-between mt-2 pt-2 border-t border-borderSubtle/70">
                <span className="text-[11px] font-mono text-slate-400">{alert.metric}</span>
                {alert.acknowledged ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-teal-400 font-mono">
                    <CheckCircle2 className="w-3 h-3" />
                    ACK
                  </span>
                ) : (
                  <button
                    onClick={() => onAcknowledge(alert.id)}
                    className="px-2 py-0.5 rounded bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-[11px] font-medium text-cyan-300 transition-colors"
                  >
                    Acknowledge
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
