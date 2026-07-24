# PR description

## Summary

Core Support Ticket Management System: Express + MongoDB API and Next.js web UI for creating, listing, updating, commenting on, searching, and transitioning tickets under a fixed status allow-list.

- **API (`apps/api`)** — Zod-validated routes, domain status machine, populated user names, idempotent seed, 5×5 status-transition integration tests
- **Web (`apps/web`)** — list (debounced search + status filter), create, detail (edit / status actions / comments / 404), API error display
- **Ops** — Compose Mongo, `.env.example` files, README runbook; no secrets committed
- **Review hygiene** — max lengths on free text, `.strict()` on create/comment bodies, keep-in-sync note on web transition map

## Out of scope

Auth, pagination, Swagger, user CRUD, and other Stretch items.

## Test plan

- [x] `cd apps/api && npm test` — 28 passed (full 5×5 matrix + malformed status + unknown id)
- [x] Manual: create / update / comment / search / filter via UI against local API
- [x] Manual: allowed status transitions from UI persist; illegal ones show error and leave status unchanged
- [x] Manual: unknown ticket URL → not-found UI
- [x] Smoke: `POST /tickets` with extra `status` field → `400` `VALIDATION_ERROR` (unrecognized key)
- [x] Restart API + local Mongo; tickets/comments still present (Compose path documented; not used on this machine — no Docker)

## How to run

See `README.md` (Compose → env → install → seed → API + web).

## Notes for reviewers

- Status changes only via `PATCH /tickets/:id/status`; field PATCH cannot set `status`
- Unknown user ids in bodies → `400`; missing ticket in URL → `404`
- Findings and deferred items: `code-review-notes.md`, `review-fixes.md`
