import { Activity, Cpu, ShieldAlert, Gauge } from "lucide-react";

export default function KpiStrip({ machines, alerts, production }) {
  const onlineCount = machines.filter((m) => m.status !== "OFFLINE").length;
  const avgHealth = machines.length
    ? Math.round(machines.reduce((acc, m) => acc + m.healthScore, 0) / machines.length)
    : 0;
  const activeAlerts = alerts.filter((a) => !a.acknowledged).length;
  const oee = production?.oee ?? 0;

  const cards = [
    {
      label: "Active Workcells",
      value: `${onlineCount} / ${machines.length}`,
      sub: "M-01 through M-04",
      icon: Cpu,
      accent: "text-cyan-400",
    },
    {
      label: "Fleet Health Index",
      value: `${avgHealth}%`,
      sub: avgHealth >= 80 ? "Within nominal envelope" : "Attention required",
      icon: Activity,
      accent: avgHealth >= 80 ? "text-teal-400" : "text-amber-400",
    },
    {
      label: "Plant OEE",
      value: `${oee}%`,
      sub: production?.shift || "Active Shift",
      icon: Gauge,
      accent: "text-cyan-400",
    },
    {
      label: "Unacknowledged Alerts",
      value: activeAlerts,
      sub: activeAlerts > 0 ? "Immediate triage advised" : "Queue clear",
      icon: ShieldAlert,
      accent: activeAlerts > 0 ? "text-rose-400" : "text-teal-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="bg-panel border border-borderSubtle rounded-lg p-4 flex items-start justify-between"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                {item.label}
              </p>
              <p className={`text-2xl font-mono font-semibold tabular-nums mt-1 ${item.accent}`}>
                {item.value}
              </p>
              <p className="text-xs text-slate-500 mt-1">{item.sub}</p>
            </div>
            <div className="p-2 rounded bg-obsidian border border-borderSubtle">
              <Icon className={`w-4 h-4 ${item.accent}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
