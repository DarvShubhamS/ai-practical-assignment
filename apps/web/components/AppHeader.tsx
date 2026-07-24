import Link from "next/link";

export function AppHeader() {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight text-zinc-900">
          Support Tickets
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/" className="text-zinc-600 hover:text-zinc-900">
            All tickets
          </Link>
          <Link
            href="/tickets/new"
            className="rounded-md bg-zinc-900 px-3 py-1.5 font-medium text-white hover:bg-zinc-800"
          >
            New ticket
          </Link>
        </nav>
      </div>
    </header>
  );
}
