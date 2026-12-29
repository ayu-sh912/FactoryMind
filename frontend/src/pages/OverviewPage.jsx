import { useFactory } from "../context/FactoryContext";
import KpiStrip from "../components/dashboard/KpiStrip";
import MachineHealthCard from "../components/dashboard/MachineHealthCard";
import LiveTelemetryChart from "../components/dashboard/LiveTelemetryChart";
import AlertsPanel from "../components/dashboard/AlertsPanel";
import ApprovalQueue from "../components/governance/ApprovalQueue";
import SectionHeader from "../components/common/SectionHeader";
import { LoadingSkeleton } from "../components/common/StateViews";

export default function OverviewPage() {
  const {
    machines,
    alerts,
    production,
    approvals,
    loading,
    acknowledgeAlert,
    handleApprovalDecision,
  } = useFactory();

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton rows={2} />
        <LoadingSkeleton rows={4} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <KpiStrip machines={machines} alerts={alerts} production={production} />

      <section>
        <SectionHeader
          title="Workcell Health Matrix"
          subtitle="Real-time status across active shop-floor assets"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {machines.map((machine) => (
            <MachineHealthCard key={machine.id} machine={machine} />
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <LiveTelemetryChart machines={machines} />
        </div>
        <div className="lg:col-span-1">
          <AlertsPanel alerts={alerts} onAcknowledge={acknowledgeAlert} />
        </div>
      </section>

      <section>
        <ApprovalQueue approvals={approvals} onDecision={handleApprovalDecision} />
      </section>
    </div>
  );
}
