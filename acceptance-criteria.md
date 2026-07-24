# Acceptance Criteria

## Core

- [ ] Create a ticket via the UI with title, description, priority (`Low` / `Medium` / `High`), and creator (from seeded users); assignee optional; new ticket appears with status `Open`
- [ ] Create a ticket without an assignee; list/detail show unassigned (not a raw id)
- [ ] Ticket list shows tickets loaded from the database; `createdBy` / `assignedTo` display **names** from populated `{ id, name }` (not raw ObjectIds)
- [ ] Opening a ticket shows its fields and comments; comment authors show **names** from populated `{ id, name }`
- [ ] Update title, description, priority, and assignee from the UI (including setting or clearing assignee); changes persist after refresh
- [ ] Add a comment with a message and author (from seeded users); comment appears on the ticket detail after submit
- [ ] Keyword search filters the list by title/description text
- [ ] Status filter restricts the list to the selected status
- [ ] Search/filter with no matches returns an empty list (not an error)
- [ ] Perform each allowed status transition from the UI and see the new status persisted:
  - [ ] Open → In Progress
  - [ ] Open → Cancelled
  - [ ] In Progress → Resolved
  - [ ] In Progress → Cancelled
  - [ ] Resolved → Closed
- [ ] After creating/updating data, restart the API (and Mongo if stopped with the Compose volume); previously created tickets and comments are still present

## Validation

- [ ] Create ticket without title → API `400` with `{ error: { code, message, details } }`
- [ ] Create ticket without priority → API `400` with the same error shape
- [ ] Create ticket with priority other than `Low` / `Medium` / `High` → API `400`
- [ ] Create ticket without `assignedTo` succeeds (`assignedTo` null in response)
- [ ] Create/update with unknown `createdBy` → API `400` (not `404`)
- [ ] Create/update with `assignedTo` set to an unknown user id → API `400` (not `404`)
- [ ] Add comment with empty message → API `400`
- [ ] Add comment with unknown author user id → API `400`
- [ ] Filter list with an invalid status query value → API `400`
- [ ] Same-status transition (e.g. Open → Open) → API `400`
- [ ] Skip-ahead / backward / from terminal status (e.g. Open → Resolved, In Progress → Closed, Closed → anything, Cancelled → anything) → API `400`
- [ ] Transition or update with a non-existent ticket id in the URL → API `404` (not `400`)

## Error Handling

- [ ] When create/update fails validation, the UI shows the API error (does not look like success)
- [ ] When a status transition is rejected, the UI shows the error and the ticket status is unchanged after refresh
- [ ] When a ticket id in the URL does not exist, the UI shows a not-found state

## Testing

- [ ] Status-transition integration tests use the production allow-list (or an equivalent shared map) as the source of truth
- [ ] Tests insert a ticket already in the `from` status via a test helper (direct DB/API insert) — do not walk allowed steps to reach `from`
- [ ] Tests iterate all `5 × 5` `(from, to)` pairs over `Open`, `In Progress`, `Resolved`, `Closed`, `Cancelled`:
  - [ ] Pair is in the allow-list → assert success and persisted status is `to`
  - [ ] Pair is not in the allow-list (including same status and transitions from Closed/Cancelled) → assert `400`, error shape `{ error: { code, message, details } }`, and status still `from`
- [ ] Separate cases: malformed status string → `400`; unknown ticket id in URL → `404`
- [ ] `npm test` (or the documented test command) passes locally against the test database setup

## Documentation

- [ ] `README.md` has steps to run Mongo (Compose), install, seed, start API and web
- [ ] `.env.example` lists required vars (including `MONGODB_URI`) without real secrets
- [ ] Seed script/data populates at least one User (and runnable sample data as documented)
- [ ] Repo has no committed `.env` or other secret files
