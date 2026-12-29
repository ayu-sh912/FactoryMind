import { AlertTriangle, RefreshCw, Inbox } from "lucide-react";

export function LoadingSkeleton({ rows = 3 }) {
  return (
    <div className="bg-panel border border-borderSubtle rounded-lg p-5 space-y-3">
      <div className="h-4 w-1/3 bg-slate-800 rounded animate-pulse" />
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="h-12 w-full bg-slate-800/60 rounded animate-pulse" />
      ))}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="bg-rose-950/30 border border-rose-500/40 rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-rose-300">Telemetry Stream Disrupted</h3>
          <p className="text-xs text-rose-200/80 mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-xs font-medium text-rose-200 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reconnect
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title = "No records available", description }) {
  return (
    <div className="border border-dashed border-borderSubtle rounded-lg p-8 text-center flex flex-col items-center justify-center">
      <Inbox className="w-7 h-7 text-slate-500 mb-2" />
      <p className="text-sm font-medium text-slate-300">{title}</p>
      {description && <p className="text-xs text-slate-500 mt-1 max-w-sm">{description}</p>}
    </div>
  );
}
