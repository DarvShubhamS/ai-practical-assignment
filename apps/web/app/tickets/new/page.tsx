import Link from "next/link";
import { CreateTicketForm } from "@/components/CreateTicketForm";
import { ErrorBanner } from "@/components/ErrorBanner";
import { listUsers } from "@/lib/api";
import { formatApiError } from "@/lib/apiError";
import type { User } from "@/lib/types";

export default async function NewTicketPage() {
  let users: User[] = [];
  let error: string | null = null;

  try {
    users = await listUsers();
  } catch (err) {
    error = formatApiError(err);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
          ← Back to tickets
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">
          Create ticket
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Status starts as Open. Assignee is optional.
        </p>
      </div>

      <ErrorBanner message={error} />

      {users.length > 0 ? (
        <div className="rounded-md border border-zinc-200 bg-white p-5">
          <CreateTicketForm users={users} />
        </div>
      ) : (
        !error && (
          <p className="text-sm text-zinc-600">
            No seeded users available. Run the API seed script first.
          </p>
        )
      )}
    </div>
  );
}
