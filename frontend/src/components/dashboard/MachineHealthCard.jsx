import { Link } from "react-router-dom";
import { Thermometer, Waves, Zap, ArrowUpRight } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import { formatNumber } from "../../utils/formatters";

export default function MachineHealthCard({ machine }) {
  const isCritical = machine.status === "CRITICAL";
  const isWarning = machine.status === "WARNING";

  const borderClass = isCritical
    ? "border-rose-500/40 hover:border-rose-400"
    : isWarning
    ? "border-amber-500/40 hover:border-amber-400"
    : "border-borderSubtle hover:border-cyan-500/50";

  return (
    <div
      className={`bg-panel border ${borderClass} rounded-lg p-4 transition-colors flex flex-col justify-between`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-xs font-mono font-semibold text-cyan-400">
              {machine.id}
            </span>
            <h3 className="text-sm font-semibold text-slate-100 mt-0.5">
              {machine.name}
            </h3>
            <p className="text-xs text-slate-500">{machine.line}</p>
          </div>
          <StatusBadge status={machine.status} pulse={isCritical} />
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">Health Index</span>
            <span className="font-mono font-semibold text-slate-200 tabular-nums">
              {machine.healthScore}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-obsidian rounded-full overflow-hidden border border-borderSubtle">
            <div
              className={`h-full transition-all duration-300 ${
                machine.healthScore < 60
                  ? "bg-rose-500"
                  : machine.healthScore < 80
                  ? "bg-amber-400"
                  : "bg-teal-400"
              }`}
              style={{ width: `${machine.healthScore}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-borderSubtle">
          <div>
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <Thermometer className="w-3 h-3 text-cyan-400" />
              Temp
            </div>
            <p className="text-xs font-mono font-semibold text-slate-200 tabular-nums mt-0.5">
              {formatNumber(machine.temperature)}°C
            </p>
          </div>

          <div>
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <Waves className="w-3 h-3 text-teal-400" />
              Vib
            </div>
            <p className="text-xs font-mono font-semibold text-slate-200 tabular-nums mt-0.5">
              {formatNumber(machine.vibration, 2)} mm/s
            </p>
          </div>

          <div>
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <Zap className="w-3 h-3 text-amber-400" />
              Load
            </div>
            <p className="text-xs font-mono font-semibold text-slate-200 tabular-nums mt-0.5">
              {formatNumber(machine.powerKw)} kW
            </p>
          </div>
        </div>
      </div>

      <Link
        to={`/machines/${machine.id}`}
        className="mt-4 pt-2.5 border-t border-borderSubtle flex items-center justify-between text-xs font-medium text-cyan-400 hover:text-cyan-300"
      >
        <span>Inspect Diagnostics</span>
        <ArrowUpRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
