# Review fixes

Follow-up from the Core PR-style review in `code-review-notes.md`. Only changes that close a real gap without churn or migration.

## Fixed now

### H1 — Max length on free-text fields

**File:** `apps/api/src/validation/ticketSchemas.js`

- `title` max **200**
- `description` max **5000**
- comment `message` max **5000**

Applied on create and update (and create-comment) so oversized payloads get HTTP **400** with the standard validation error shape instead of being persisted unbounded.

### M2 — `.strict()` on create and comment bodies

**File:** `apps/api/src/validation/ticketSchemas.js`

- `createTicketBodySchema` and `createCommentBodySchema` now use `.strict()`, matching `updateTicketBodySchema`.
- Unknown keys (e.g. attempting to set `status` on create) are rejected with **400** instead of silently ignored.

### M4 (partial) — Keep-in-sync comment on web transition map

**File:** `apps/web/lib/statusTransitions.ts`

- Comment clarifies the map mirrors `apps/api/src/domain/statusTransitions.js`, API is source of truth, and the web copy must stay aligned for UI buttons only.

No shared package or drift test added — that stays a follow-up.

## Left as follow-ups (and why)

| ID | Item | Why not now |
|----|------|-------------|
| M3 | Harden `embedUser` for unpopulated refs | Latent; all current call sites populate. Fix when a path serializes without populate |
| M4 | Automated drift test (web map ≡ API allow-list) | Insurance, not a runtime bug; comment is enough for Core |
| M5 | Integration tests for create/comment/query validation 400s | New work, no behavior change; mandatory transition matrix already covered |
| L6 | `Vary: Origin` on CORS | Local fixed-origin Core; polish for caching intermediaries |
| L7 | Avoid reassigning `req.query` | Only matters on Express 5 upgrade — migrate then |
| L8 | Schema trim / index / comment nits | Consistency at seed scale; no user-facing bug |
| L9 | Graceful shutdown | Local Core process lifecycle is fine as-is |

## Not treated as defects

- Missing auth / authorization — Stretch, out of Core by design
- No major security blockers found for Core (see `code-review-notes.md`)

## How to verify

```bash
cd apps/api && npm test
```

Manual smoke (optional): create/update/comment with a string longer than the limits → expect **400**; create with an extra body field (e.g. `status`) → expect **400**.
