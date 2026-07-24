# Code review notes

PR-style review of the Core support-ticket monorepo (`apps/api`, `apps/web`, seed/infra). Scope: security, validation gaps, error handling, layering, and consistency. Auth is out of Core (Stretch) and was not treated as a defect.

## Verdict

No major security flaws that must block Core. Architecture is sound: thin Express routes → services → models, Zod at the route edge, domain allow-list for status transitions, consistent `{ error: { code, message, details } }` shape, escaped regex search, React text rendering (no `dangerouslySetInnerHTML`), secrets not committed.

**Security pushback:** Asked separately which findings were actual security issues that must be fixed. H1 (unbounded free text) was walked back from “High / must-fix” to hygiene / mild DoS-adjacent — nothing in this review was a mandatory security fix for Core. Auth gaps are Stretch by design, not Core defects.

## Findings (by severity)

### High

| ID | Finding | Why it matters |
|----|---------|----------------|
| H1 | Free-text fields (`title`, `description`, `message`) had `.min(1)` only — no `.max()` | Unbounded request bodies can inflate storage / mild DoS; validation gap a ticket API is expected to close |

### Medium

| ID | Finding | Why it matters |
|----|---------|----------------|
| M2 | `createTicketBodySchema` / `createCommentBodySchema` were not `.strict()` while update was | Create silently dropped unknown keys (e.g. `status`); inconsistent contract with PATCH |
| M3 | `embedUser` can mishandle an unpopulated ObjectId ref (`id` becomes a Buffer) | Latent only — every current path populates first |
| M4 | Web `ALLOWED_TRANSITIONS` duplicates API domain map with no drift guard | UI buttons can drift from API allow-list; API remains authoritative |
| M5 | Only status-transition integration tests exist; acceptance checklist marks many validation cases done | Those cases appear manual; no automated regression for create/comment/query 400s |

### Low

| ID | Finding | Why it matters |
|----|---------|----------------|
| L6 | CORS middleware omits `Vary: Origin` | Cache edge case; fixed single origin is otherwise fine for local Core |
| L7 | `validate()` reassigns `req.query` | Fine on Express 4; breaks if upgraded to Express 5 |
| L8 | Small consistency nits (`q` not trimmed in schema; ticket URL id vs body ObjectId rules; no text indexes for search) | Not wrong for Core scale / intentional 404-for-bad-id behavior |
| L9 | No SIGTERM / disconnect handling after startup | Acceptable for local Core |

## Explicitly checked and OK

- Regex search escaped (`escapeRegex`) — no ReDoS / injection from `q`
- Status only via `PATCH /:id/status` + domain `canTransition`; generic update cannot set `status`
- Unknown / malformed ticket URL id → `404`; bad bodies / invalid transitions → `400` with shared error shape
- `.env` gitignored; only `.env.example` tracked
- CORS fixed origin (not `*`); no credentials wildcard
- Business logic in domain/services, not Next route handlers or thin Express routers

## What was fixed in this pass

See `review-fixes.md` — H1, M2, and an M4 keep-in-sync comment. Everything else left as follow-up.
