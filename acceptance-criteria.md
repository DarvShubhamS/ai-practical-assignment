# Acceptance Criteria

## Spec coverage map (Core)

Maps assignment Core expectations (as captured in `requirements-analysis.md` FRs/NFRs) to checkboxes below so gaps are obvious.

| Spec / Core expectation | Covered by |
|-------------------------|------------|
| Create ticket (title, description, priority, creator, optional assignee) → `Open` | Core · create items |
| List tickets from DB; show user **names** not raw ids | Core · list / populate |
| Ticket detail with fields + comments (author names) | Core · detail / comments |
| Update title, description, priority, assignee (set/clear) | Core · update |
| Status only via allow-list machine; invalid rejected by API | Core · transitions; Validation · transition rejects; Testing · 5×5 |
| Add comment (message + seeded author) | Core · comment |
| Keyword search + status filter; empty result ≠ error | Core · search / filter |
| Data survives restart (Mongo persistence) | Core · restart persistence |
| Backend validates input; `400` + `{ error: { code, message, details } }` | Validation |
| Missing ticket in URL → `404` (not `400`) | Validation · unknown id; Testing · 404 case; Error Handling · not-found UI |
| UI shows API errors / not-found meaningfully | Error Handling |
| Integration tests: valid transitions succeed, invalid → `400` | Testing |
| Runnable locally: Compose Mongo, `.env.example`, seed, setup docs; no committed secrets | Documentation |

Stretch (auth, pagination, Swagger, user CRUD, etc.) is **out of scope** and not listed.

---

## Core

- [x] Create a ticket via the UI with title, description, priority (`Low` / `Medium` / `High`), and creator (from seeded users); assignee optional; new ticket appears with status `Open`
- [x] Create a ticket without an assignee; list/detail show unassigned (not a raw id)
- [x] Ticket list shows tickets loaded from the database; `createdBy` / `assignedTo` display **names** from populated `{ id, name }` (not raw ObjectIds)
- [x] Opening a ticket shows its fields and comments; comment authors show **names** from populated `{ id, name }`
- [x] Update title, description, priority, and assignee from the UI (including setting or clearing assignee); changes persist after refresh
- [x] Add a comment with a message and author (from seeded users); comment appears on the ticket detail after submit
- [x] Keyword search filters the list by title/description text
- [x] Status filter restricts the list to the selected status
- [x] Search/filter with no matches returns an empty list (not an error)
- [x] Perform each allowed status transition from the UI and see the new status persisted:
  - [x] Open → In Progress
  - [x] Open → Cancelled
  - [x] In Progress → Resolved
  - [x] In Progress → Cancelled
  - [x] Resolved → Closed
- [x] After creating/updating data, restart the API (and Mongo); previously created tickets and comments are still present — verified against **local Mongo** on this machine (Docker/Compose not installed here; Compose volume path is still documented in README/setup for other environments)

## Validation

- [x] Create ticket without title → API `400` with `{ error: { code, message, details } }`
- [x] Create ticket without priority → API `400` with the same error shape
- [x] Create ticket with priority other than `Low` / `Medium` / `High` → API `400`
- [x] Create ticket without `assignedTo` succeeds (`assignedTo` null in response)
- [x] Create/update with unknown `createdBy` → API `400` (not `404`)
- [x] Create/update with `assignedTo` set to an unknown user id → API `400` (not `404`)
- [x] Add comment with empty message → API `400`
- [x] Add comment with unknown author user id → API `400`
- [x] Filter list with an invalid status query value → API `400`
- [x] Same-status transition (e.g. Open → Open) → API `400`
- [x] Skip-ahead / backward / from terminal status (e.g. Open → Resolved, In Progress → Closed, Closed → anything, Cancelled → anything) → API `400`
- [x] Transition or update with a non-existent ticket id in the URL → API `404` (not `400`)

## Error Handling

- [x] When create/update fails validation, the UI shows the API error (does not look like success)
- [x] When a status transition is rejected, the UI shows the error and the ticket status is unchanged after refresh
- [x] When a ticket id in the URL does not exist, the UI shows a not-found state

## Testing

- [x] Status-transition integration tests use the production allow-list (or an equivalent shared map) as the source of truth
- [x] Tests insert a ticket already in the `from` status via a test helper (direct DB/API insert) — do not walk allowed steps to reach `from`
- [x] Tests iterate all `5 × 5` `(from, to)` pairs over `Open`, `In Progress`, `Resolved`, `Closed`, `Cancelled`:
  - [x] Pair is in the allow-list → assert success and persisted status is `to`
  - [x] Pair is not in the allow-list (including same status and transitions from Closed/Cancelled) → assert `400`, error shape `{ error: { code, message, details } }`, and status still `from`
- [x] Separate cases: malformed status string → `400`; unknown ticket id in URL → `404`
- [x] `npm test` (or the documented test command) passes locally against the test database setup

## Documentation

- [x] `README.md` has steps to run Mongo (Compose), install, seed, start API and web
- [x] `.env.example` lists required vars (including `MONGODB_URI`) without real secrets
- [x] Seed script/data populates at least one User (and runnable sample data as documented)
- [x] Repo has no committed `.env` or other secret files
