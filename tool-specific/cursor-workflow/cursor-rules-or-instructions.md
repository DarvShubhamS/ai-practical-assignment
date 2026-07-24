# Cursor rules / instructions

## Validation (API)

- Prefer Zod at the Express route edge (body and query). Do not rely on Mongoose alone for request validation.
- All API rejections use HTTP 400 with body shape `{ error: { code, message, details } }` (`details` may be null or an object/array of field issues).
- Invalid status transitions are domain rules in a dedicated module (not “just a Zod enum”); still reject them with HTTP 400 and the same error shape.

## Status transitions

Allowed only:

- Open → In Progress
- Open → Cancelled
- In Progress → Resolved
- In Progress → Cancelled
- Resolved → Closed

Anything not in that list is rejected, including same-status no-ops (e.g. Open → Open). Closed and Cancelled are terminal — no further transitions.

## Ticket model

- Fields: `id`, `title`, `description`, `priority`, `status`, `assignedTo`, `createdBy`, `createdAt`, `updatedAt`
- Priority values: `Low` | `Medium` | `High`

## Stack

- API: `apps/api` — Node, Express, Mongoose, MongoDB.
- Web: `apps/web` — Next.js, Tailwind.
- Persistence belongs on the Express API, not in Next route handlers.
- Mongo via `MONGODB_URI` / `.env`; never commit secrets. Keep `.env.example` in the repo.

## Domain (Core only)

- Entities: User (seeded only — no user-management UI), Ticket, Comment.
- Features: create / list / detail / update ticket, status transitions, comments, keyword search + status filter, data survives restart.
- Auth is out of Core (Stretch only). Do not add Stretch (pagination, Swagger, user CRUD, Docker extras) unless asked.

## Dependencies and docs

- Ask before adding any package.
- Do not write content into empty markdown artifact files; the user fills those in.

## Tests

- Mandatory: integration tests that valid transitions succeed and invalid transitions are rejected (400).
