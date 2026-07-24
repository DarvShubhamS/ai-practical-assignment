import Link from "next/link";
import { PriorityLabel, StatusBadge } from "@/components/Badges";
import { CommentsSection } from "@/components/CommentsSection";
import { EditTicketForm } from "@/components/EditTicketForm";
import { ErrorBanner } from "@/components/ErrorBanner";
import { StatusActions } from "@/components/StatusActions";
import { getTicket, listUsers } from "@/lib/api";
import { ApiError, formatApiError } from "@/lib/apiError";
import { displayUserName, formatDate } from "@/lib/format";
import type { TicketDetail, User } from "@/lib/types";

type Params = Promise<{ id: string }>;

export default async function TicketDetailPage({
  params,
}: {
  params: Params;
}) {
  const { id } = await params;

  let ticket: TicketDetail | null = null;
  let users: User[] = [];
  let error: string | null = null;
  let notFound = false;

  try {
    [ticket, users] = await Promise.all([getTicket(id), listUsers()]);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound = true;
    } else {
      error = formatApiError(err);
    }
  }

  if (notFound) {
    return (
      <div className="space-y-4">
        <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
          ← Back to tickets
        </Link>
        <div className="rounded-md border border-zinc-200 bg-white px-4 py-10 text-center">
          <h1 className="text-xl font-semibold text-zinc-900">
            Ticket not found
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            No ticket exists for id <code className="text-zinc-800">{id}</code>.
          </p>
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="space-y-4">
        <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
          ← Back to tickets
        </Link>
        <ErrorBanner message={error ?? "Unable to load ticket."} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
          ← Back to tickets
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            {ticket.title}
          </h1>
          <StatusBadge status={ticket.status} />
        </div>
        <p className="mt-2 text-sm text-zinc-600">{ticket.description}</p>
        <dl className="mt-4 grid gap-2 text-sm text-zinc-700 sm:grid-cols-2">
          <div>
            <dt className="text-zinc-500">Priority</dt>
            <dd>
              <PriorityLabel priority={ticket.priority} />
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500">Created by</dt>
            <dd>{ticket.createdBy.name}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">Assignee</dt>
            <dd>{displayUserName(ticket.assignedTo)}</dd>
          </div>
          <div>
            <dt className="text-zinc-500">Updated</dt>
            <dd>{formatDate(ticket.updatedAt)}</dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-md border border-zinc-200 bg-white p-5">
          <StatusActions ticket={ticket} />
        </div>
        <div className="rounded-md border border-zinc-200 bg-white p-5">
          <EditTicketForm
            key={ticket.updatedAt}
            ticket={ticket}
            users={users}
          />
        </div>
      </div>

      <div className="rounded-md border border-zinc-200 bg-white p-5">
        <CommentsSection
          ticketId={ticket.id}
          comments={ticket.comments}
          users={users}
        />
      </div>
    </div>
  );
}
