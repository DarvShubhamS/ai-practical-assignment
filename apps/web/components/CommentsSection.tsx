"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ErrorBanner } from "@/components/ErrorBanner";
import { addComment } from "@/lib/api";
import { formatApiError } from "@/lib/apiError";
import { formatDate } from "@/lib/format";
import type { Comment, User } from "@/lib/types";

export function CommentsSection({
  ticketId,
  comments,
  users,
}: {
  ticketId: string;
  comments: Comment[];
  users: User[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [createdBy, setCreatedBy] = useState(users[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await addComment(ticketId, { message, createdBy });
      setMessage("");
      router.refresh();
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-base font-semibold text-zinc-900">Comments</h2>

      {comments.length === 0 ? (
        <p className="text-sm text-zinc-600">No comments yet.</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="border-l-2 border-zinc-200 pl-3 text-sm"
            >
              <p className="text-zinc-900">{comment.message}</p>
              <p className="mt-1 text-xs text-zinc-500">
                {comment.createdBy.name} · {formatDate(comment.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={onSubmit} className="space-y-3 border-t border-zinc-200 pt-4">
        <h3 className="text-sm font-medium text-zinc-800">Add comment</h3>
        <ErrorBanner message={error} />

        <label className="block space-y-1 text-sm">
          <span className="font-medium text-zinc-700">Author</span>
          <select
            required
            value={createdBy}
            onChange={(event) => setCreatedBy(event.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500 sm:max-w-xs"
          >
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1 text-sm">
          <span className="font-medium text-zinc-700">Message</span>
          <textarea
            required
            rows={3}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
          />
        </label>

        <button
          type="submit"
          disabled={submitting || users.length === 0}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
        >
          {submitting ? "Posting…" : "Post comment"}
        </button>
      </form>
    </section>
  );
}
