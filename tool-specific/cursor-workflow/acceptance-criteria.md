# Acceptance criteria (Cursor workflow)

Working copy of Core acceptance criteria for Cursor sessions. Canonical checklist also lives at repo root `acceptance-criteria.md` — keep them aligned.

## Spec coverage map (Core)

| Spec / Core expectation | Covered by |
|-------------------------|------------|
| Create ticket (title, description, priority, creator, optional assignee) → `Open` | Core · create |
| List tickets; show user **names** not raw ids | Core · list / populate |
| Ticket detail + comments (author names) | Core · detail / comments |
| Update title, description, priority, assignee | Core · update |
| Status only via allow-list; invalid rejected by API | Core · transitions; Validation; Testing · 5×5 |
| Add comment (message + seeded author) | Core · comment |
| Keyword search + status filter; empty ≠ error | Core · search / filter |
| Data survives restart (Mongo) | Core · restart persistence |
| Backend validates; `400` + `{ error: { code, message, details } }` | Validation |
| Missing ticket in URL → `404` | Validation · unknown id; Testing; Error Handling UI |
| UI shows API errors / not-found | Error Handling |
| Integration tests: valid transitions succeed, invalid → `400` | Testing |
| Runnable locally: Compose, `.env.example`, seed, docs; no secrets | Documentation |

Stretch is **out of scope**.

---

## Core

- [x] Create ticket via UI (title, description, priority, creator; assignee optional) → status `Open`
- [x] Create without assignee; list/detail show unassigned (not a raw id)
- [x] List shows populated `{ id, name }` for creator / assignee
- [x] Detail shows fields + comments with author names
- [x] Update title, description, priority, assignee (set/clear); persists after refresh
- [x] Add comment with message + seeded author; appears on detail
- [x] Keyword search on title/description
- [x] Status filter
- [x] No matches → empty list (not an error)
- [x] Allowed transitions from UI, persisted:
  - [x] Open → In Progress
  - [x] Open → Cancelled
  - [x] In Progress → Resolved
  - [x] In Progress → Cancelled
  - [x] Resolved → Closed
- [x] Restart API (and local Mongo); previously created tickets/comments still present (verified on this machine without Docker/Compose; Compose volume path remains documented for others)

## Validation

- [x] Create without title → `400` + error shape
- [x] Create without priority → `400`
- [x] Invalid priority → `400`
- [x] Create without `assignedTo` succeeds (`null`)
- [x] Unknown `createdBy` → `400` (not `404`)
- [x] Unknown `assignedTo` → `400`
- [x] Empty comment message → `400`
- [x] Unknown comment author → `400`
- [x] Invalid status query → `400`
- [x] Same-status transition → `400`
- [x] Skip-ahead / backward / from terminal → `400`
- [x] Unknown ticket id in URL → `404`
- [x] Create with unrecognized body key (e.g. `status`) → `400` (`.strict()`)

## Error Handling

- [x] Create/update validation failure shown in UI
- [x] Rejected transition shown; status unchanged after refresh
- [x] Unknown ticket id → not-found UI

## Testing

- [x] Production allow-list as source of truth
- [x] Direct insert into `from` status
- [x] Full 5×5 matrix (allowed → success + persisted; rejected → `400` + unchanged)
- [x] Malformed status → `400`; unknown id → `404`
- [x] `npm test` passes

## Documentation

- [x] README: Compose, install, seed, start API/web
- [x] `.env.example` without secrets
- [x] Seed populates users + sample tickets/comments
- [x] No committed `.env` / secrets
