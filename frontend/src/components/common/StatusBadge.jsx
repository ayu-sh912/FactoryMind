import { getStatusTheme } from "../../utils/formatters";

export default function StatusBadge({ status, pulse = false }) {
  const theme = getStatusTheme(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-mono font-medium border ${theme.bg} ${theme.text} ${theme.border}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${theme.dot} ${
          pulse ? "animate-pulse" : ""
        }`}
      />
      {status}
    </span>
  );
}
