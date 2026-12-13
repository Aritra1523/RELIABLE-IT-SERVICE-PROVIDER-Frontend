import { cn } from "@/lib/utils";

const TONES = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  brand: "bg-brand-50 text-brand-700 border-brand-100",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  info: "bg-sky-50 text-sky-700 border-sky-200",
};

const STATUS_TONE_MAP = {
  New: "info",
  Contacted: "brand",
  Qualified: "warning",
  "Proposal Sent": "brand",
  Converted: "success",
  Lost: "danger",
  Planning: "neutral",
  "To Do": "neutral",
  "In Progress": "info",
  "In Review": "warning",
  Review: "warning",
  "On Hold": "warning",
  Completed: "success",
  Active: "success",
  Inactive: "neutral",
  Pending: "warning",
  Low: "neutral",
  Medium: "info",
  High: "warning",
  Urgent: "danger",
  admin: "brand",
  manager: "info",
  developer: "neutral",
  client: "success",
};

export function Badge({ children, tone, status, dot = false, className }) {
  const resolvedTone = tone || STATUS_TONE_MAP[status || children] || "neutral";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        TONES[resolvedTone],
        className
      )}
    >
      {dot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full", {
            "bg-slate-500": resolvedTone === "neutral",
            "bg-brand-600": resolvedTone === "brand",
            "bg-emerald-600": resolvedTone === "success",
            "bg-amber-600": resolvedTone === "warning",
            "bg-rose-600": resolvedTone === "danger",
            "bg-sky-600": resolvedTone === "info",
          })}
        />
      )}
      {children}
    </span>
  );
}
