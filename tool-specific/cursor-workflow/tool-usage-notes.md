# Tool usage notes (Cursor)

How Cursor was used on this assignment — practical notes for the workflow artifact, not a full transcript.

## Rules / context loading

- **Always-on domain rules:** `.cursor/rules/support-ticket.mdc` (`alwaysApply: true`) plus the assessment copy at `tool-specific/cursor-workflow/cursor-rules-or-instructions.md` (kept in sync).
- **Session context files in this folder:** `project-context.md`, `spec.md`, `tasks.md`, `acceptance-criteria.md` — short pointers so chats don’t re-litigate Core scope, the status machine, or stack layout.
- **Long detail stays in root docs:** `requirements-analysis.md`, `design-notes.md`, `api-contract.md`, `data-model.md`, `README.md`.

## What worked well

- **Rules before codegen** — Zod-at-edge, 400 for all rejects, dedicated status module, ask-before-packages, don’t auto-fill empty markdown (until explicitly asked). Cut re-explaining domain every chat.
- **Thin slices** — API scaffold → state machine + 5×5 tests → remaining routes → web UI → search bugfix → review hygiene. Each slice had a clear “done.”
- **Production allow-list as test source of truth** — agent imported `statusTransitions.js` instead of inventing a second map.
- **Pushback on review severity** — asked which findings were real security must-fixes; H1 walked back to hygiene; avoided busywork Stretch/follow-ups.

## Friction / slips

- **Ask-before-packages** was violated three times in implementation (express/mongoose/dotenv, mongodb-memory-server, zod) — logged honestly in `ai-prompts/implementation.md`.
- **First transition test draft** had wrong require paths / wrong module name — replaced with HTTP integration suite (see `ai-prompts/debugging.md` / implementation log).
- **Empty markdown rule** — agents must not fill assignment artifacts until asked; this pass fills them on request.
- **Duplicated transition map** on the web — acceptable for Core; keep-in-sync comment added; drift test left as follow-up.

## Typical Cursor patterns used

| Pattern | Example |
|---------|---------|
| Proposal then write | Cursor rules candidate list → then write files after Zod/400 decisions |
| Doc-driven implement | “Implement routes from `api-contract.md`” |
| Bug report → minimal fix | Search debounce / Clear (`TicketFilters.tsx`) |
| PR-style review → triage → small fix | `code-review-notes.md` → fix H1/M2 only |

## Commands agents should prefer

```bash
# Mongo
docker compose up -d

# API
cd apps/api && npm install && npm run seed && npm run dev
cd apps/api && npm test

# Web
cd apps/web && npm install && npm run dev
```

Do not commit `.env` / `.env.local`. Do not add Stretch unless asked.
