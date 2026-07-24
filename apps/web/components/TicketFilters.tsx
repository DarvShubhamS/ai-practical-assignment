"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { STATUSES } from "@/lib/constants";

export function TicketFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "");

  function apply(nextQ: string, nextStatus: string) {
    const params = new URLSearchParams();
    if (nextQ.trim()) {
      params.set("q", nextQ.trim());
    }
    if (nextStatus) {
      params.set("status", nextStatus);
    }
    const query = params.toString();
    startTransition(() => {
      router.push(query ? `/?${query}` : "/");
    });
  }

  return (
    <form
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
      onSubmit={(event) => {
        event.preventDefault();
        apply(q, status);
      }}
    >
      <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
        <span className="font-medium text-zinc-700">Search</span>
        <input
          type="search"
          name="q"
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder="Title or description"
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500"
        />
      </label>

      <label className="flex w-full flex-col gap-1 text-sm sm:w-48">
        <span className="font-medium text-zinc-700">Status</span>
        <select
          name="status"
          value={status}
          onChange={(event) => {
            const next = event.target.value;
            setStatus(next);
            apply(q, next);
          }}
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500"
        >
          <option value="">All statuses</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
        >
          {isPending ? "Filtering…" : "Filter"}
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            setQ("");
            setStatus("");
            startTransition(() => router.push("/"));
          }}
          className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
        >
          Clear
        </button>
      </div>
    </form>
  );
}
