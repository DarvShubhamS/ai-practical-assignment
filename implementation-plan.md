# Implementation plan

Ordered build plan for Core. Status reflects the repo as of the post-review hygiene pass.

## Principles

- Core only — no auth, pagination, Swagger, user CRUD unless asked
- API owns Mongo; web is a client of `api-contract.md`
- Status changes only through dedicated endpoint + domain allow-list
- Zod at the route edge; all rejects `400` with shared error shape; missing ticket URL → `404`

## Phases

### 1. Planning & design — done

- [x] Requirements, assumptions, PO questions (`requirements-analysis.md`)
- [x] Cursor rules (Zod, 400, transitions, stack, ask-before-packages)
- [x] Design notes, API contract, data model
- [x] Acceptance criteria + testing approach (5×5 matrix)

### 2. API foundation — done

- [x] `apps/api` Express + Mongoose + `MONGODB_URI`
- [x] User / Ticket / Comment models + indexes
- [x] Compose Mongo + `.env.example`
- [x] Idempotent seed in `database/seed.js`

### 3. Status machine + mandatory tests — done

- [x] `domain/statusTransitions.js` (`ALLOWED_TRANSITIONS`, `canTransition`)
- [x] `PATCH /tickets/:id/status`
- [x] Integration tests: full 5×5, direct insert into `from`, malformed status, unknown id
- [x] `npm test` green

### 4. Remaining API surface — done

- [x] Zod schemas + validate middleware + error handler
- [x] `GET /users`, list/create/get/patch tickets, comments
- [x] Populate `{ id, name }`; regex search; unknown users → 400
- [x] Review hygiene: max lengths + `.strict()` on create/comment

### 5. Web UI — done

- [x] Next.js app, API client, env example
- [x] List (search/filter), create, detail (edit / status / comments / 404)
- [x] Debounced search + immediate Clear
- [x] Mirrored transition map for buttons (API still enforces)

### 6. Docs & review — done / residual

- [x] README runbook
- [x] Test results, code-review notes, review fixes
- [x] Prompt / Cursor workflow artifacts
- [x] Restart-persistence confirmed against local Mongo; acceptance criteria ticked (Compose documented, not used here)
- [ ] Follow-ups only if needed later: broader validation tests, `embedUser` guard, transition drift test (see `review-fixes.md`)

## Dependency order (why this sequence)

```text
models + seed → status module + tests → rest of routes → web UI → docs/review
```

Tests early lock the transition contract before the UI depends on it. Web last so the contract is stable.
