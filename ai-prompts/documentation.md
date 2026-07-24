# AI prompts — documentation

Prompt history for setup/docs artifacts. Summaries, not verbatim transcripts. Headings match the assignment: Prompt, Response, Accepted, Changed, Rejected, Why.

---

## README — local run path

### Prompt

Write / update `README.md` so someone can run the project from a clean machine: prerequisites, env, Compose Mongo, install, seed, start API and web, tests. Explain why the repo uses `apps/api` and `apps/web` instead of root `src/` / `tests/`. No secrets in the doc.

### Response

README covering:

- Prerequisites (Node 20+, Docker Compose)
- Monorepo layout (`apps/api`, `apps/web`, `database/`) and why it differs from a single-app template
- Env tables for API (`PORT`, `MONGODB_URI`, `CORS_ORIGIN`) and web (`NEXT_PUBLIC_API_URL`) with `.env.example` copy steps
- Compose vs local Mongo on 27017; volume so data survives container restart
- Install, seed (`npm run seed` from `apps/api`), two-terminal run, health check, `npm test`
- Typical first-time path block

### Accepted

- Runnable path matching Documentation acceptance criteria
- Explicit “do not commit `.env`” and `.env.example` only
- Monorepo layout rationale for the assignment template mismatch

### Changed

- Expanded after API/web existed so commands match real scripts (`dev`, `seed`, `test`)

### Rejected

- Pasting real secrets or production deployment runbooks
- Stretch features (auth, Swagger, cloud hosts) in the setup story

### Why

- Spec NFR: runnable locally with Compose, examples, seed, and no committed secrets
- Readers need the `apps/*` layout called out so they don’t look for root `src/`

---

## Setup / seed notes alignment

### Prompt

Document database setup next to the seed script (`database/setup-notes.md`) so Compose + seed aren’t only in the README.

### Response

(Filled in this documentation pass — see `database/setup-notes.md`.) Points at Compose, `MONGODB_URI`, idempotent seed behavior, and how to re-run safely.

### Accepted

- Short setup notes in `database/` alongside `seed.js`
- Idempotent upsert semantics called out (email / title / ticketId+message)

### Changed

- Left detailed “first-time path” in README; setup-notes stays DB-focused

### Rejected

- Duplicating the entire README into `database/`

### Why

- Assignment expects DB artifacts under `database/`; README remains the primary runbook
