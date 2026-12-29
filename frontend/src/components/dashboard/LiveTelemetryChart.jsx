import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import SectionHeader from "../common/SectionHeader";
import { EmptyState } from "../common/StateViews";

export default function LiveTelemetryChart({ machines, fixedMachineId = null }) {
  const [selectedId, setSelectedId] = useState(fixedMachineId || "M-01");
  const activeMachineId = fixedMachineId || selectedId;
  const machine = machines.find((m) => m.id === activeMachineId) || machines[0];

  if (!machine) {
    return <EmptyState title="No telemetry stream selected" />;
  }

  return (
    <div className="bg-panel border border-borderSubtle rounded-lg p-5">
      <SectionHeader
        title={`Live Sensor Telemetry — ${machine.id}`}
        subtitle={`${machine.name} • Real-time thermal, vibration & power draw`}
        rightSlot={
          !fixedMachineId && (
            <div className="flex items-center gap-1 bg-obsidian p-1 rounded border border-borderSubtle">
              {machines.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedId(m.id)}
                  className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                    activeMachineId === m.id
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {m.id}
                </button>
              ))}
            </div>
          )
        }
      />

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={machine.telemetryHistory} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
            <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="time"
              stroke="#64748B"
              tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              stroke="#64748B"
              tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
              tickLine={false}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              stroke="#64748B"
              tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
              tickLine={false}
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
            <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="temperature"
              name="Temp (°C)"
              stroke="#06B6D4"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="powerKw"
              name="Power (kW)"
              stroke="#14B8A6"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="vibration"
              name="Vibration (mm/s)"
              stroke="#F59E0B"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
