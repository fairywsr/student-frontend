import { STATUS_CONFIG } from "../constants/admissionStatus";

export function StatusBadge({ status }) {
  const normalized = String(status || "pending").toLowerCase();
  const config = STATUS_CONFIG[normalized] || {
    label: status || "Unknown",
    badgeClass: "bg-slate-100 text-slate-700 ring-slate-600/20",
    dotClass: "bg-slate-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${config.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`} />
      {config.label}
    </span>
  );
}
