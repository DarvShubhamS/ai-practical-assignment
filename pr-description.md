# PR description

## Summary

Core Support Ticket Management System: Express + MongoDB API and Next.js web UI for creating, listing, updating, commenting on, searching, and transitioning tickets under a fixed status allow-list.

- **API (`apps/api`)** — Zod-validated routes, domain status machine, populated user names, idempotent seed, 5×5 status-transition integration tests
- **Web (`apps/web`)** — list (debounced search + status filter), create, detail (edit / status actions / comments / 404), API error display
- **Ops** — Compose Mongo, `.env.example` files, README runbook; no secrets committed
- **Review hygiene** — max lengths on free text, `.strict()` on create/comment bodies, keep-in-sync note on web transition map

## Features implemented

Core only (see `acceptance-criteria.md`):

- Create ticket — title, description, priority (`Low` / `Medium` / `High`), `createdBy` from seeded users; optional `assignedTo`; status always starts `Open`
- List tickets from Mongo — `createdBy` / `assignedTo` shown as populated `{ id, name }` (or unassigned)
- Ticket detail — fields + comments with author names
- Update fields — title, description, priority, assignee (set or clear); `createdBy` not changed by field PATCH
- Status transitions — only via allow-list (`Open` → `In Progress` | `Cancelled`; `In Progress` → `Resolved` | `Cancelled`; `Resolved` → `Closed`); invalid → API `400`, status unchanged
- Comments — append-only message + author from seeded users
- Keyword search (`q` on title/description) + status filter; empty list is not an error
- Persistence — MongoDB; data survives restart when using the documented setup
- Validation / errors — backend `400` with `{ error: { code, message, details } }`; missing ticket in URL → `404`; UI shows API failures and not-found
- Supporting read — `GET /users` for creator / assignee / comment-author pickers (not user CRUD)
- Integration tests — full 5×5 status matrix against production `statusTransitions.js` (28 passed)

## Technical changes

| Area | What landed |
|------|-------------|
| Layout | Monorepo `apps/api` (Express, Mongoose, Zod) + `apps/web` (Next.js, Tailwind); persistence only on the API |
| Domain | Pure allow-list module `apps/api/src/domain/statusTransitions.js`; status writes only via `PATCH /tickets/:id/status` |
| Validation | Zod at route edge (body/query); max lengths on free text; `.strict()` on create/update/comment bodies |
| Services / models | Thin routes → services → Mongoose; user-id existence checks → `400`; populate users on ticket/comment responses |
| Search | Case-insensitive regex on title/description (escaped); index on `status` for filter |
| Web | Routes `/`, `/tickets/new`, `/tickets/[id]`; debounced search (~300ms) + immediate Clear; status buttons mirror allow-list (API remains source of truth) |
| Tests | `mongodb-memory-server` + Node test runner; tickets inserted directly in `from` status (no walk-up) |
| Review fixes | H1 max lengths, M2 `.strict()` on create/comment, M4 keep-in-sync comment on web map (`review-fixes.md`) |

## Database changes

- **Collections** — User (seeded only), Ticket, Comment (see `data-model.md`)
- **Indexes** — User unique `email`; Ticket `status`; Comment `ticketId`
- **No migration runner** — schemas live in `apps/api/src/models/`
- **Seed** — `database/seed.js` (via `apps/api` `npm run seed`): idempotent upserts — 4 users by email, ~12 tickets by title (all statuses/priorities; some unassigned), sample comments by `(ticketId, message)`
- **Local Mongo** — Docker Compose `mongo:7` on `27017` with `mongo_data` volume (recommended), or any local Mongo; `MONGODB_URI` from `apps/api/.env.example`
- **Search** — no Mongo text index (regex partial match at seed scale)
- Setup detail: `database/setup-notes.md`

## AI usage summary

Primary tool: **Cursor** (Plan for planning/design; Agent for build). Pattern: propose → decide → write. Durable context in `.cursor/rules/support-ticket.mdc`. Detail: `final-ai-usage-summary.md`, `reflection.md`, `tool-workflow.md`, `ai-prompts/*`.

| Helped | Needed human override |
|--------|------------------------|
| 5×5 integration matrix against production allow-list | Ask-before-packages slipped (express/mongoose/dotenv, mongodb-memory-server, zod) |
| Scaffolding models/routes/Zod from contract + data model | First transition test draft (wrong paths / module name) — replaced |
| Review finding list to triage | Design: required assignee, frontend join vs populate, text index vs regex |
| Rules / short project context across chats | Review H1 severity inflation; search/Clear bug found manually |

Checked via local run + seed, `npm test` (28 passed), acceptance checklist (restart against **local** Mongo; Compose documented but unused here), and triage of only H1/M2 (+ keep-in-sync).

## Screenshots / demo notes

No screenshot assets in the repo. Manual demo path against local API + web:

1. Seed (`cd apps/api && npm run seed`) → start API + web → open list
2. **List** — type in Search (debounced); change Status; Clear resets to all tickets
3. **Create** — New ticket → fill fields, optional Unassigned → lands on detail as `Open`
4. **Detail** — edit fields; allowed status buttons only; add comment with author picker
5. **Transitions** — walk Open → In Progress → Resolved → Closed; try an illegal move if you force the API — UI banner, status unchanged after refresh
6. **404** — open `/tickets/<unknown-id>` → not-found UI
7. **Persistence** — create/comment, restart API (and Mongo if using Compose without `-v`), data still present

UI map: `ui-flow.md`. Search/Clear fix story: `debugging-notes.md`.

## Known limitations

- Auth / authorization out of Core (Stretch) — identity via seeded-user dropdowns
- No pagination; list returns all matches
- Comments append-only (no edit/delete)
- Web `ALLOWED_TRANSITIONS` duplicates the API map (comment only; no automated drift test)
- Automated tests cover status transitions + malformed status + unknown id only — create/comment/query validation 400s and search UI are manual
- `embedUser` assumes populated refs (latent if a path serializes without populate)
- Closed / Cancelled still allow field edits and comments (interim Core call; see PO questions in `requirements-analysis.md`)
- Persistence verified on **local Mongo** on this machine — Compose path documented, Docker not used here
- No graceful shutdown / SIGTERM handling; CORS omits `Vary: Origin` (local fixed origin)

## Future improvements

From review follow-ups and reflection (not in this PR):

- Auth and role-based permissions (Stretch)
- Pagination; optional Swagger
- Shared package or drift test so web transition map ≡ API allow-list
- Integration tests for create/comment/query validation 400s
- Harden `embedUser` for unpopulated ObjectId refs
- Express 5–safe query validation (avoid reassigning `req.query`); `Vary: Origin`; graceful shutdown
- Text/index tuning if the dataset grows beyond seed scale
- Enforce ask-before-packages in the agent workflow; earlier UI smoke for search/Clear next to `npm test`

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
