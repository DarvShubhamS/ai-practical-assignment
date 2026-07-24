# Spec (Cursor workflow)

Compressed Core spec for agent sessions. Full FR/NFR text: `requirements-analysis.md`. Checkable criteria: root `acceptance-criteria.md` (and the copy under this folder).

## Goal

Build a runnable full-stack support-ticket app (API + web + Mongo) covering Core features only.

## Must build

1. **Create ticket** — title, description, priority, `createdBy` (seeded user); `assignedTo` optional; status starts `Open`
2. **List tickets** — from DB; show creator/assignee **names** (populated `{ id, name }`), not raw ids
3. **Ticket detail** — fields + comments; comment authors show names
4. **Update fields** — title, description, priority, assignee (set or clear)
5. **Status transitions** — only via allow-list machine; invalid → API `400`, status unchanged
6. **Comments** — message + author from seeded users
7. **Search / filter** — keyword on title/description; filter by status; empty list is not an error
8. **Persistence** — Mongo; data survives process restart when using Compose volume
9. **Validation** — backend rejects bad input with `400` + `{ error: { code, message, details } }`
10. **Not found** — unknown ticket id in URL → `404`
11. **UI errors** — show API failures / not-found meaningfully
12. **Tests** — integration: valid transitions succeed; invalid → `400` (full 5×5 matrix against production allow-list)
13. **Docs / setup** — README, `.env.example`, seed, Compose; no committed secrets

## Status machine (exact)

| From | To |
|------|-----|
| Open | In Progress, Cancelled |
| In Progress | Resolved, Cancelled |
| Resolved | Closed |
| Closed | *(none)* |
| Cancelled | *(none)* |

Reject same-status, skip-ahead, backward, and any move from Closed/Cancelled.

## Must not build (unless asked)

Auth, pagination, Swagger, user-management UI, Stretch extras.

## Supporting endpoint

`GET /users` — read-only list of seeded users for pickers (not user CRUD).
