# Requirement Analysis

## Selected Project Option

Support Ticket Management System — Core only.

## My Understanding

A small internal tool for managing support tickets. Internal users create tickets, update them, add comments, search and filter the list, and move tickets through a fixed status lifecycle. Users exist in the database as seeded records only — there is no login or user-management UI in Core. The backend enforces validation and status-transition rules; the frontend surfaces errors clearly.

## Functional Requirements

1. The system shall allow a user to create a ticket with title, description, priority, assignee, and creator.
2. The system shall list all tickets from the database.
3. The system shall show a ticket detail view including its fields and comments.
4. The system shall allow updating ticket fields: title, description, priority, and assignee.
5. The system shall change ticket status only through the enforced state machine; invalid transitions are rejected by the backend.
6. The system shall allow adding comments to a ticket; each comment has an author selected from the seeded users (same pattern as ticket creator).
7. The system shall support keyword search and filtering by status on the ticket list.
8. The system shall persist all data in MongoDB so it remains available after the application restarts.
9. The system shall validate required fields and reject invalid input on the backend.
10. The system shall display meaningful error states in the UI when the API rejects a request.

## Non-Functional Requirements

1. The API shall reject invalid input and invalid status transitions with HTTP 400 and body shape `{ error: { code, message, details } }`.
2. The API shall return HTTP 404 for requests targeting a ticket that does not exist (distinct from validation/transition failures, which stay 400).
3. Integration tests shall prove that valid status transitions succeed and invalid transitions are rejected with 400.
4. The application shall be runnable locally with MongoDB (Docker Compose), an `.env.example`, seed data, and setup instructions — no secrets committed to the repository.
5. Data shall survive application and database process restarts when using the documented local setup with a persistent Mongo volume.

## Assumptions

- Without authentication, the UI selects `createdBy` and `assignedTo` from seeded users (e.g. dropdown).
- New tickets are created with status `Open`.
- Priority is required on create; allowed values are `Low`, `Medium`, and `High` (exact casing).
- Status values are `Open`, `In Progress`, `Resolved`, `Closed`, and `Cancelled` (exact casing).
- Keyword search matches against ticket `title` and `description` only, not comment text.
- Comments are append-only in Core — no edit or delete.
- For Core I am proceeding as if non-status fields (title, description, priority, assignee) stay editable on Closed and Cancelled tickets; this is an interim call until the product owner answers question 3 below (lock vs keep editable).
- A single assignee per ticket; `assignedTo` references a seeded user.
- Ticket list returns all matching tickets without pagination.

## Clarifications (Questions for a Product Owner)

1. How should the UI represent the "current user" when there is no login — always a picker, or a persisted selection in the browser?
2. Can comments be added to Closed or Cancelled tickets, or are those tickets read-only for new activity?
3. Should Closed and Cancelled tickets remain editable (title, description, priority, assignee), or should they be locked?
4. Should keyword search be case-insensitive, and should it match partial words?
5. Is there a default priority if the user does not select one, or is the field always required?
6. Is soft delete or archival needed, or is Cancelled sufficient as the terminal "won't fix" state?

**Worth discussing later (not in Core):** role-based permissions (e.g. only assignee can change status) would need auth and is Stretch territory; adding it now would expand scope without a spec requirement.

## Edge Cases

### Status transitions

**Allowed transitions only:**

| From | To |
|------|-----|
| Open | In Progress |
| Open | Cancelled |
| In Progress | Resolved |
| In Progress | Cancelled |
| Resolved | Closed |

**Rejected transitions:**

- **Same status** — e.g. Open → Open, In Progress → In Progress. Treated as invalid, not a no-op.
- **Terminal states** — Closed and Cancelled accept no further transitions.
- **Skip-ahead** — e.g. Open → Resolved, Open → Closed, In Progress → Closed, Resolved → Cancelled, Resolved → In Progress.
- **Backward moves** — e.g. In Progress → Open, Resolved → In Progress, Closed → any, Cancelled → any.
- **Unknown or malformed status** — invalid enum value in the request body → 400 with validation error shape.
- **Missing ticket** — transition requested for a non-existent ticket ID → 404, not 400.

### Other edge cases

- **Create with missing required fields** — empty title, missing priority, unassigned creator → 400.
- **Assignee, creator, or comment author references unknown user** — 400 (bad id in the request body). 404 is reserved for when the resource in the URL (e.g. ticket) does not exist.
- **Empty comment body** — 400.
- **Search/filter with no matches** — return empty list, not an error.
- **Filter by invalid status value** — 400 on the query parameter.
- **Concurrent updates** — last write wins is acceptable for Core; optimistic locking is not required unless the PO asks for it.
