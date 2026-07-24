# Project context (Cursor workflow)

## What this is

Core **Support Ticket Management System** — small internal tool. Seeded users (no login). Create / list / detail / update tickets, status transitions via a fixed allow-list, comments, keyword search + status filter. Data in MongoDB.

## Stack

| Piece | Choice |
|-------|--------|
| API | `apps/api` — Node, Express, Mongoose, Zod, MongoDB |
| Web | `apps/web` — Next.js (App Router), TypeScript, Tailwind |
| DB | MongoDB 7 via Docker Compose (`docker-compose.yml`), `MONGODB_URI` |
| Seed | `database/seed.js` — idempotent upserts; `npm run seed` from `apps/api` |

Persistence lives on the Express API only — not in Next route handlers.

## Domain (Core)

- **Entities:** User (seeded only), Ticket, Comment
- **Priorities:** `Low` \| `Medium` \| `High`
- **Statuses:** `Open`, `In Progress`, `Resolved`, `Closed`, `Cancelled`
- **Allowed transitions only:** Open → In Progress \| Cancelled; In Progress → Resolved \| Cancelled; Resolved → Closed. Same-status and anything else rejected; Closed/Cancelled terminal
- **Auth:** out of Core (Stretch). Do not add unless asked

## Validation / errors

- Zod at the Express route edge
- All rejects → HTTP **400** with `{ error: { code, message, details } }` (including illegal transitions)
- Missing ticket in URL → **404** (not 400)
- Unknown user id in body → **400**

## Where truth lives

- Status machine: `apps/api/src/domain/statusTransitions.js` (API source of truth)
- Web mirrors the map for UI buttons only (`apps/web/lib/statusTransitions.ts`) — keep in sync
- Contract / model docs: `api-contract.md`, `data-model.md`, `design-notes.md`
- Working rules: `.cursor/rules/support-ticket.mdc` and `tool-specific/cursor-workflow/cursor-rules-or-instructions.md`

## Out of scope for Core

Auth, pagination, Swagger, user CRUD, comment edit/delete, RBAC, extra Docker apps.
