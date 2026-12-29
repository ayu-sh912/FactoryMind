export const formatTimestamp = (isoString) => {
  if (!isoString) return "--:--:--";
  const date = new Date(isoString);
  return date.toLocaleTimeString("en-IN", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

export const formatNumber = (num, decimals = 1) => {
  if (num === null || num === undefined || Number.isNaN(num)) return "0.0";
  return Number(num).toFixed(decimals);
};

export const getStatusTheme = (status) => {
  const normalized = (status || "").toUpperCase();
  switch (normalized) {
    case "ONLINE":
    case "OPTIMAL":
    case "APPROVED":
    case "HEALTHY":
      return {
        dot: "bg-teal-400",
        text: "text-teal-400",
        bg: "bg-teal-500/10",
        border: "border-teal-500/30",
      };
    case "WARNING":
    case "DEGRADED":
    case "PENDING":
    case "LOW_STOCK":
      return {
        dot: "bg-amber-400",
        text: "text-amber-400",
        bg: "bg-amber-500/10",
        border: "border-amber-500/30",
      };
    case "CRITICAL":
    case "FAULT":
    case "OFFLINE":
    case "REJECTED":
      return {
        dot: "bg-rose-500",
        text: "text-rose-400",
        bg: "bg-rose-500/10",
        border: "border-rose-500/30",
      };
    default:
      return {
        dot: "bg-slate-400",
        text: "text-slate-400",
        bg: "bg-slate-500/10",
        border: "border-slate-500/30",
      };
  }
};
