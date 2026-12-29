import { useFactory } from "../context/FactoryContext";
import AiAgentPanel from "../components/governance/AiAgentPanel";
import ApprovalQueue from "../components/governance/ApprovalQueue";
import AuditTimeline from "../components/governance/AuditTimeline";
import { LoadingSkeleton } from "../components/common/StateViews";

export default function GovernancePage() {
  const { agentLogs, approvals, auditLogs, loading, handleApprovalDecision } = useFactory();

  if (loading) return <LoadingSkeleton rows={4} />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ApprovalQueue approvals={approvals} onDecision={handleApprovalDecision} />
        </div>
        <div className="lg:col-span-5">
          <AiAgentPanel logs={agentLogs} />
        </div>
      </div>

      <AuditTimeline auditLogs={auditLogs} />
    </div>
  );
}
