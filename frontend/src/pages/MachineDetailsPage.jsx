import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Cpu, Clock, Wrench, Activity } from "lucide-react";
import { useFactory } from "../context/FactoryContext";
import StatusBadge from "../components/common/StatusBadge";
import LiveTelemetryChart from "../components/dashboard/LiveTelemetryChart";
import AlertsPanel from "../components/dashboard/AlertsPanel";
import { LoadingSkeleton, EmptyState } from "../components/common/StateViews";
import { formatNumber } from "../utils/formatters";

export default function MachineDetailsPage() {
  const { machineId } = useParams();
  const navigate = useNavigate();
  const { machines, alerts, loading, acknowledgeAlert } = useFactory();

  if (loading) return <LoadingSkeleton rows={4} />;

  const machine = machines.find((m) => m.id === machineId);

  if (!machine) {
    return (
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-cyan-400">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
        </Link>
        <EmptyState
          title={`Machine ID "${machineId}" not found`}
          description="Select one of the provisioned workcells: M-01, M-02, M-03, or M-04."
        />
      </div>
    );
  }

  const machineAlerts = alerts.filter((a) => a.machineId === machine.id);

  const specs = [
    { label: "Spindle / Drive Speed", value: `${machine.rpm} RPM`, icon: Activity },
    { label: "Continuous Uptime", value: machine.uptime, icon: Clock },
    { label: "Last Preventive Service", value: machine.lastMaintenance, icon: Wrench },
    { label: "Controller Firmware", value: machine.firmware, icon: Cpu },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-panel border border-borderSubtle rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Link
            to="/"
            className="mt-1 p-1.5 rounded bg-obsidian border border-borderSubtle text-slate-400 hover:text-cyan-300"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-mono font-bold text-cyan-400">{machine.id}</span>
              <h1 className="text-base font-semibold text-slate-100">{machine.name}</h1>
              <StatusBadge status={machine.status} pulse={machine.status === "CRITICAL"} />
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{machine.line}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-obsidian p-1 rounded border border-borderSubtle">
          {machines.map((m) => (
            <button
              key={m.id}
              onClick={() => navigate(`/machines/${m.id}`)}
              className={`px-3 py-1 rounded text-xs font-mono transition-colors ${
                m.id === machine.id
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {m.id}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-panel border border-borderSubtle rounded-lg p-4">
          <p className="text-xs text-slate-400 uppercase">Health Score</p>
          <p className="text-2xl font-mono font-semibold text-teal-400 tabular-nums mt-1">
            {machine.healthScore}%
          </p>
        </div>
        <div className="bg-panel border border-borderSubtle rounded-lg p-4">
          <p className="text-xs text-slate-400 uppercase">Core Temperature</p>
          <p className="text-2xl font-mono font-semibold text-cyan-400 tabular-nums mt-1">
            {formatNumber(machine.temperature)}°C
          </p>
        </div>
        <div className="bg-panel border border-borderSubtle rounded-lg p-4">
          <p className="text-xs text-slate-400 uppercase">RMS Vibration</p>
          <p className="text-2xl font-mono font-semibold text-amber-400 tabular-nums mt-1">
            {formatNumber(machine.vibration, 2)} mm/s
          </p>
        </div>
        <div className="bg-panel border border-borderSubtle rounded-lg p-4">
          <p className="text-xs text-slate-400 uppercase">Active Power Draw</p>
          <p className="text-2xl font-mono font-semibold text-slate-100 tabular-nums mt-1">
            {formatNumber(machine.powerKw)} kW
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <LiveTelemetryChart machines={machines} fixedMachineId={machine.id} />
        </div>
        <div className="lg:col-span-1">
          <AlertsPanel alerts={machineAlerts} onAcknowledge={acknowledgeAlert} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {specs.map((spec) => {
          const Icon = spec.icon;
          return (
            <div
              key={spec.label}
              className="bg-panel border border-borderSubtle rounded-lg p-4 flex items-center gap-3"
            >
              <div className="p-2 rounded bg-obsidian border border-borderSubtle">
                <Icon className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500 uppercase">{spec.label}</p>
                <p className="text-xs font-mono font-semibold text-slate-200 mt-0.5">
                  {spec.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
