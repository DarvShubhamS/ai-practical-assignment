import Link from "next/link";
import { PriorityLabel, StatusBadge } from "@/components/Badges";
import { displayUserName, formatDate } from "@/lib/format";
import type { Ticket } from "@/lib/types";

export function TicketList({ tickets }: { tickets: Ticket[] }) {
  if (tickets.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center text-sm text-zinc-600">
        No tickets match your search or filter.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-zinc-200 border border-zinc-200 bg-white">
      {tickets.map((ticket) => (
        <li key={ticket.id}>
          <Link
            href={`/tickets/${ticket.id}`}
            className="flex flex-col gap-2 px-4 py-3 hover:bg-zinc-50 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-sm font-semibold text-zinc-900">
                  {ticket.title}
                </h2>
                <StatusBadge status={ticket.status} />
              </div>
              <p className="line-clamp-2 text-sm text-zinc-600">
                {ticket.description}
              </p>
              <p className="text-xs text-zinc-500">
                Created by {ticket.createdBy.name} · Assignee{" "}
                {displayUserName(ticket.assignedTo)} · Updated{" "}
                {formatDate(ticket.updatedAt)}
              </p>
            </div>
            <div className="shrink-0 text-sm">
              <PriorityLabel priority={ticket.priority} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
