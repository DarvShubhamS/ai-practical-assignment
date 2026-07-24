# Tasks (Cursor workflow)

Implementation checklist derived from Core spec / `acceptance-criteria.md`. Tick off what is done in the repo today.

## Planning / design

- [x] Requirements analysis (`requirements-analysis.md`)
- [x] Cursor rules (`.cursor/rules/support-ticket.mdc` + `cursor-rules-or-instructions.md`)
- [x] Design notes, API contract, data model
- [x] Acceptance criteria with Testing matrix approach
- [x] Implementation plan / test strategy docs (this pass)

## API (`apps/api`)

- [x] Express app, Mongo connection, folder layout
- [x] User / Ticket / Comment models
- [x] Domain status allow-list + `canTransition`
- [x] Zod at route edge + shared error middleware
- [x] `GET /users`
- [x] `GET /tickets` (keyword `q` + status filter)
- [x] `POST /tickets` (status `Open` server-side; optional assignee)
- [x] `GET /tickets/:id` (detail + comments, populated names)
- [x] `PATCH /tickets/:id` (fields only; `.strict()` — no status)
- [x] `PATCH /tickets/:id/status` (allow-list enforced)
- [x] `POST /tickets/:id/comments`
- [x] Max length on free-text + `.strict()` on create/comment (review hygiene)
- [x] CORS for local web origin
- [x] `.env.example` (no secrets committed)

## Database

- [x] Docker Compose Mongo + named volume
- [x] Idempotent seed (`database/seed.js`) — users, tickets across statuses/priorities, comments
- [x] Setup notes (`database/setup-notes.md`)

## Tests

- [x] 5×5 status-transition integration suite against production allow-list
- [x] Direct insert into `from` status (no walking edges)
- [x] Malformed status → 400; unknown ticket id → 404
- [x] `npm test` passes locally
- [ ] Broader API validation integration suite (follow-up — not required for Core)

## Web (`apps/web`)

- [x] Next.js app + Tailwind + API client
- [x] Ticket list with search + status filter (debounced URL search; Clear resets immediately)
- [x] Create ticket page
- [x] Ticket detail — edit, status actions, comments, 404 state
- [x] Show API errors on failed create/update/transition
- [x] Mirrored transition map for buttons + keep-in-sync comment
- [x] `.env.example` / `NEXT_PUBLIC_API_URL`

## Docs / review

- [x] README runbook
- [x] Test results recorded
- [x] Code review notes + review fixes
- [x] Prompt logs (planning, design, implementation, testing, debugging, documentation)
- [x] Manual restart-persistence confirmed against local Mongo; acceptance criteria ticked (Compose documented, not run here)
- [ ] Stretch (auth, pagination, etc.) — out of scope unless asked
