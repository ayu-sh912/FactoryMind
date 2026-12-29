import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import SectionHeader from "../common/SectionHeader";
import { EmptyState } from "../common/StateViews";

export default function ProductionOverview({ production }) {
  if (!production) {
    return <EmptyState title="Production metrics unavailable" />;
  }

  const progressPct = Math.min(
    100,
    Math.round((production.unitsProduced / production.targetUnits) * 100)
  );

  const subMetrics = [
    { label: "Availability", value: `${production.availability}%` },
    { label: "Performance", value: `${production.performance}%` },
    { label: "Quality Yield", value: `${production.quality}%` },
    { label: "Defect Rate", value: `${production.defectRate}%` },
  ];

  return (
    <div className="bg-panel border border-borderSubtle rounded-lg p-5">
      <SectionHeader
        title="Production Overview"
        subtitle={`${production.shift} • Throughput & OEE Breakdown`}
        rightSlot={
          <span className="text-xs font-mono text-teal-400 bg-teal-500/10 border border-teal-500/30 px-2.5 py-1 rounded">
            OEE {production.oee}%
          </span>
        }
      />

      <div className="mb-5 p-3.5 rounded bg-obsidian border border-borderSubtle">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-slate-400">Shift Output Progress</span>
          <span className="font-mono text-slate-200 tabular-nums">
            {production.unitsProduced} / {production.targetUnits} units ({progressPct}%)
          </span>
        </div>
        <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-borderSubtle">
          <div
            className="h-full bg-cyan-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-3 border-t border-borderSubtle">
          {subMetrics.map((m) => (
            <div key={m.label}>
              <p className="text-[11px] text-slate-500 uppercase">{m.label}</p>
              <p className="text-sm font-mono font-semibold text-slate-200 tabular-nums mt-0.5">
                {m.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={production.hourlyOutput} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="hour"
              stroke="#64748B"
              tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
            />
            <YAxis
              stroke="#64748B"
              tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#060B14",
                borderColor: "#1E293B",
                borderRadius: "6px",
                fontSize: "12px",
                fontFamily: "JetBrains Mono",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Bar dataKey="actual" name="Actual Units" fill="#06B6D4" radius={[3, 3, 0, 0]} />
            <Bar dataKey="target" name="Target Quota" fill="#334155" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
