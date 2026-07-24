# Design Notes

## Architecture Overview

```
apps/web (Next.js + Tailwind)  →  HTTP/JSON  →  apps/api (Express + Zod + Mongoose)  →  MongoDB
```

- **Web** — UI for list, detail, create/update, status changes, comments, search/filter. No direct DB access.
- **API** — Only place that talks to MongoDB. Routes → Zod validation → services → Mongoose models. Status changes go through a dedicated transition module before save.
- **Database** — MongoDB via Docker Compose locally; connection string from `MONGODB_URI`.

Monorepo layout: `apps/api`, `apps/web`. Shared domain constants (statuses, priorities) can live in the API and be mirrored on the web, or a tiny shared package later — not required for Core.

### Supporting read: seeded users

Create ticket and add comment need pickers for `createdBy` / `assignedTo` / comment `author`. Core has no user-management UI, but the UI still needs the seeded list. **`GET /users`** is a read-only supporting endpoint for those pickers — not user CRUD. Without it, FRs for create/comment cannot be met from the UI.

## Frontend Design

- Ticket list with keyword input and status filter. Keyword search is a case-insensitive regex on title/description (partial matches); not a Mongo text index.
- Ticket detail: fields, status actions limited to allowed next states (can still send illegal ones; API is source of truth), comments list + add form.
- Create/edit forms: priority enum, user dropdowns from `GET /users`.
- On API `400`/`404`, show `error.message` (and field `details` when present). Do not treat failed requests as success.

## Backend Design

| Layer | Responsibility |
|-------|----------------|
| Routes | HTTP, wire Zod middleware, call services |
| Zod schemas | Request body/query shape and enums |
| `statusTransitions` module | Pure allow-list: is `(from, to)` allowed? |
| Services | Load ticket, validate user ids exist, apply transition or field updates, persist |
| Models | Mongoose schemas / indexes |

Status change is a **separate endpoint** from field update so every status write must pass the transition module (field PATCH cannot set `status`).

## Where the state machine sits (and why it is on its own)

**Location:** `apps/api` pure module (e.g. `src/domain/statusTransitions.js`) exporting the allow-list and `canTransition(from, to)`.

**Why not only Zod:** Zod can check that `status` is one of the five enum strings. It cannot know whether **Open → Resolved** is legal — that depends on the ticket’s **current** status. That rule is domain logic.

**Why not only Mongoose:** Schema enums don’t encode edges. Putting transition rules in a pre-save hook hides them from tests and from the route layer’s explicit `400` path.

**Why its own module:** One source of truth for the API and for the **5 × 5** integration test matrix (tests import the same allow-list). Controllers stay thin: load ticket → `canTransition` → save or `400`.

Allowed edges only: Open → In Progress | Cancelled; In Progress → Resolved | Cancelled; Resolved → Closed. Anything else (including same status) is rejected; Closed and Cancelled are terminal.

## Validation Strategy

1. **Zod at the route edge** — body/query types, required fields, priority/status enums, non-empty strings.
2. **Service checks** — referenced user ids exist (unknown id → `400`); ticket id in URL exists (missing → `404`).
3. **Domain** — status transitions via `canTransition` → `400` with same error shape if illegal.

Do not rely on Mongoose alone for request validation.

## Error Handling Strategy

| Situation | Status | Body |
|-----------|--------|------|
| Validation or illegal transition | `400` | `{ error: { code, message, details } }` |
| Ticket id in URL not found | `404` | `{ error: { code, message, details } }` (`details` may be `null`) |

- `code` — stable string (e.g. `VALIDATION_ERROR`, `INVALID_TRANSITION`, `NOT_FOUND`).
- `message` — human-readable.
- `details` — field issues array/object, or `null`.

UI displays these; illegal transition leaves stored status unchanged.

## Testing Strategy Link

See `acceptance-criteria.md` (Testing) and `ai-prompts/testing.md`: integration tests over all 5 × 5 status pairs against the production allow-list; tickets inserted directly in `from` status via test helper.
