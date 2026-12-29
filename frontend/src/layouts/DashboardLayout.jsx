import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Cpu,
  Factory,
  ShieldCheck,
  Radio,
  RefreshCw,
} from "lucide-react";
import { useFactory } from "../context/FactoryContext";
import { formatTimestamp } from "../utils/formatters";
import { ErrorBanner } from "../components/common/StateViews";

export default function DashboardLayout() {
  const {
    socketConnected,
    lastSync,
    isMockMode,
    error,
    refreshAll,
    approvals,
    alerts,
  } = useFactory();

  const pendingApprovals = approvals.filter((a) => a.status === "PENDING").length;
  const activeAlerts = alerts.filter((a) => !a.acknowledged).length;

  const navItems = [
    { to: "/", label: "Overview", icon: LayoutDashboard, badge: activeAlerts || null },
    { to: "/machines/M-01", label: "Machine Details", icon: Cpu },
    { to: "/operations", label: "Production & Inventory", icon: Factory },
    { to: "/governance", label: "AI & Approvals", icon: ShieldCheck, badge: pendingApprovals || null },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-obsidian text-slate-200">
      <header className="sticky top-0 z-30 bg-panel/95 backdrop-blur border-b border-borderSubtle px-4 lg:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center">
            <span className="font-mono font-bold text-sm text-cyan-400">FM</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm tracking-wide text-slate-100">
                FACTORYMIND NEXUS
              </span>
              <span className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
                GENISYS '27 • PS-07
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isMockMode && (
            <span className="hidden md:inline-block text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300">
              SIMULATED STREAM
            </span>
          )}

          <div className="flex items-center gap-2 px-2.5 py-1 rounded bg-obsidian border border-borderSubtle text-xs font-mono">
            <Radio
              className={`w-3.5 h-3.5 ${
                socketConnected ? "text-teal-400" : "text-rose-400"
              }`}
            />
            <span className={socketConnected ? "text-teal-300" : "text-rose-300"}>
              {socketConnected ? "LIVE" : "DISCONNECTED"}
            </span>
            <span className="hidden sm:inline text-slate-500">
              | {formatTimestamp(lastSync)}
            </span>
          </div>

          <button
            onClick={refreshAll}
            title="Force Sync"
            className="p-1.5 rounded bg-obsidian hover:bg-panelHover border border-borderSubtle text-slate-400 hover:text-cyan-300 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </header>

      <nav className="bg-panel border-b border-borderSubtle px-4 lg:px-6 overflow-x-auto">
        <div className="flex items-center gap-1 h-11">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                      : "text-slate-400 hover:text-slate-200 hover:bg-panelHover"
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    {item.badge}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </div>
      </nav>

      <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 lg:p-6 space-y-6">
        {error && <ErrorBanner message={error} onRetry={refreshAll} />}
        <Outlet />
      </main>
    </div>
  );
}
