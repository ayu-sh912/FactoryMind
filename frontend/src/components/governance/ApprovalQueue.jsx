import { ShieldCheck, Check, X } from "lucide-react";
import SectionHeader from "../common/SectionHeader";
import StatusBadge from "../common/StatusBadge";
import { EmptyState } from "../common/StateViews";
import { formatTimestamp } from "../../utils/formatters";

export default function ApprovalQueue({ approvals, onDecision }) {
  const pendingCount = approvals.filter((a) => a.status === "PENDING").length;

  return (
    <div className="bg-panel border border-borderSubtle rounded-lg p-5">
      <SectionHeader
        title="Human Approval Queue"
        subtitle="Policy-gated agent proposals requiring supervisor sign-off"
        rightSlot={
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-xs font-mono text-amber-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            {pendingCount} Pending
          </span>
        }
      />

      {approvals.length === 0 ? (
        <EmptyState
          title="Approval queue is empty"
          description="No autonomous actions are currently awaiting human authorization."
        />
      ) : (
        <div className="space-y-4">
          {approvals.map((item) => {
            const isPending = item.status === "PENDING";

            return (
              <div
                key={item.id}
                className={`p-4 rounded-lg border ${
                  isPending
                    ? "bg-obsidian border-amber-500/40"
                    : "bg-obsidian/60 border-borderSubtle opacity-80"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-cyan-400">
                      {item.id}
                    </span>
                    <span className="text-xs font-mono text-slate-400">• {item.machineId}</span>
                    <StatusBadge status={isPending ? item.riskLevel : item.status} />
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">
                    {formatTimestamp(item.createdAt)}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-slate-100 mt-2">{item.title}</h3>
                <p className="text-xs text-slate-300 mt-1">{item.rationale}</p>

                <div className="mt-3 p-2.5 rounded bg-panel border border-borderSubtle grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
                  <div>
                    <span className="text-slate-500">Policy Gate: </span>
                    <span className="text-slate-300">{item.policyRule}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Projected Impact: </span>
                    <span className="text-teal-300">{item.impact}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-borderSubtle flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-slate-500">
                    Origin: {item.requestedBy}
                  </span>

                  {isPending ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onDecision(item.id, "REJECTED")}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-xs font-medium text-rose-300 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                      <button
                        onClick={() => onDecision(item.id, "APPROVED")}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-teal-500/20 hover:bg-teal-500/30 border border-teal-500/40 text-xs font-medium text-teal-200 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve Execution
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-mono text-slate-400">
                      Resolution recorded: <strong className="text-slate-200">{item.status}</strong>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
