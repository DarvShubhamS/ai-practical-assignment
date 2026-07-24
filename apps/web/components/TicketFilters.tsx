"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { STATUSES } from "@/lib/constants";

const SEARCH_DEBOUNCE_MS = 300;

export function TicketFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const urlQ = searchParams.get("q") ?? "";
  const urlStatus = searchParams.get("status") ?? "";

  const [q, setQ] = useState(urlQ);
  const [status, setStatus] = useState(urlStatus);
  const statusRef = useRef(status);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  statusRef.current = status;

  useEffect(() => {
    setQ(urlQ);
    setStatus(urlStatus);
  }, [urlQ, urlStatus]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  function clearDebounce() {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
  }

  function navigate(nextQ: string, nextStatus: string) {
    const params = new URLSearchParams();
    const trimmed = nextQ.trim();
    if (trimmed) {
      params.set("q", trimmed);
    }
    if (nextStatus) {
      params.set("status", nextStatus);
    }
    const query = params.toString();
    if (query === searchParams.toString()) {
      return;
    }
    const href = query ? `/?${query}` : "/";
    startTransition(() => {
      router.replace(href);
    });
  }

  function onSearchChange(value: string) {
    setQ(value);
    clearDebounce();
    debounceRef.current = setTimeout(() => {
      navigate(value, statusRef.current);
    }, SEARCH_DEBOUNCE_MS);
  }

  function onStatusChange(value: string) {
    setStatus(value);
    clearDebounce();
    navigate(q, value);
  }

  function onClear() {
    clearDebounce();
    setQ("");
    setStatus("");
    startTransition(() => {
      router.replace("/");
    });
  }

  return (
    <form
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
      onSubmit={(event) => {
        event.preventDefault();
        clearDebounce();
        navigate(q, status);
      }}
    >
      <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
        <span className="font-medium text-zinc-700">Search</span>
        <input
          type="search"
          name="q"
          value={q}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Title or description"
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500"
        />
      </label>

      <label className="flex w-full flex-col gap-1 text-sm sm:w-48">
        <span className="font-medium text-zinc-700">Status</span>
        <select
          name="status"
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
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

      <button
        type="button"
        disabled={isPending}
        onClick={onClear}
        className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
      >
        Clear
      </button>
    </form>
  );
}
