"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorBanner } from "@/components/ErrorBanner";
import { updateTicketStatus } from "@/lib/api";
import { formatApiError } from "@/lib/apiError";
import { nextStatuses } from "@/lib/statusTransitions";
import type { Status, Ticket } from "@/lib/types";

export function StatusActions({ ticket }: { ticket: Ticket }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<Status | null>(null);
  const options = nextStatuses(ticket.status);

  async function transitionTo(status: Status) {
    setError(null);
    setPending(status);
    try {
      await updateTicketStatus(ticket.id, status);
      router.refresh();
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setPending(null);
    }
  }

  if (options.length === 0) {
    return (
      <div className="space-y-2">
        <h2 className="text-base font-semibold text-zinc-900">Status</h2>
        <p className="text-sm text-zinc-600">
          {ticket.status} is terminal — no further transitions.
        </p>
        <ErrorBanner message={error} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold text-zinc-900">Change status</h2>
      <p className="text-sm text-zinc-600">
        Current: <span className="font-medium text-zinc-900">{ticket.status}</span>
      </p>
      <ErrorBanner message={error} />
      <div className="flex flex-wrap gap-2">
        {options.map((status) => (
          <button
            key={status}
            type="button"
            disabled={pending !== null}
            onClick={() => transitionTo(status)}
            className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-60"
          >
            {pending === status ? "Updating…" : `→ ${status}`}
          </button>
        ))}
      </div>
    </div>
  );
}
