import { Suspense } from "react";
import { ErrorBanner } from "@/components/ErrorBanner";
import { TicketFilters } from "@/components/TicketFilters";
import { TicketList } from "@/components/TicketList";
import { listTickets } from "@/lib/api";
import { formatApiError } from "@/lib/apiError";
import type { Ticket } from "@/lib/types";

type SearchParams = Promise<{
  q?: string | string[];
  status?: string | string[];
}>;

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const q = first(params.q);
  const status = first(params.status);

  let tickets: Ticket[] = [];
  let error: string | null = null;

  try {
    tickets = await listTickets({
      q: q || undefined,
      status: status || undefined,
    });
  } catch (err) {
    error = formatApiError(err);
    tickets = [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Tickets
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Search by keyword and filter by status.
        </p>
      </div>

      <Suspense
        fallback={<p className="text-sm text-zinc-500">Loading filters…</p>}
      >
        <TicketFilters />
      </Suspense>

      <ErrorBanner message={error} />

      {!error && <TicketList tickets={tickets} />}
    </div>
  );
}
