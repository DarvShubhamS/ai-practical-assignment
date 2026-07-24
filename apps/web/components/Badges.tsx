import type { Status } from "@/lib/types";

const STATUS_STYLES: Record<Status, string> = {
  Open: "bg-sky-100 text-sky-800",
  "In Progress": "bg-amber-100 text-amber-900",
  Resolved: "bg-emerald-100 text-emerald-800",
  Closed: "bg-zinc-200 text-zinc-700",
  Cancelled: "bg-rose-100 text-rose-800",
};

const PRIORITY_STYLES: Record<string, string> = {
  Low: "text-zinc-600",
  Medium: "text-amber-700",
  High: "text-rose-700 font-medium",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function PriorityLabel({ priority }: { priority: string }) {
  return (
    <span className={`text-sm ${PRIORITY_STYLES[priority] ?? "text-zinc-700"}`}>
      {priority}
    </span>
  );
}
