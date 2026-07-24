# UI flow

Screens and navigation for the Core web app (`apps/web`). No auth — user identity is chosen from seeded users via dropdowns.

## Routes

| Path | Purpose |
|------|---------|
| `/` | Ticket list + search + status filter |
| `/tickets/new` | Create ticket |
| `/tickets/[id]` | Detail: view, edit fields, status actions, comments |

Header (`AppHeader`): link to list and “New ticket.”

## Flow diagram

```text
                    ┌─────────────┐
                    │  / (list)   │
                    └──────┬──────┘
           New ticket │    │ open row
                      ▼    ▼
            ┌──────────┐  ┌────────────────┐
            │ /tickets │  │ /tickets/[id]  │
            │   /new   │  │ detail         │
            └────┬─────┘  └────────┬───────┘
                 │ create OK       │
                 └─────────────────┘
```

## `/` — Ticket list

1. Server loads tickets via `GET /tickets?q=&status=` from URL search params.
2. **Search** — typing debounces (~300ms) into the URL; list refetch follows. Enter flushes immediately.
3. **Status** — changing the select updates the URL immediately.
4. **Clear** — resets inputs and URL to `/` immediately (list shows all again).
5. Empty matches → empty-state message (not an error). API failures → `ErrorBanner`.
6. Row click → `/tickets/[id]`.

Components: `TicketFilters`, `TicketList`, `ErrorBanner`.

## `/tickets/new` — Create

1. Load seeded users via `GET /users` for creator / optional assignee pickers.
2. Form: title, description, priority (`Low`/`Medium`/`High`), created by, assignee (optional Unassigned).
3. Submit → `POST /tickets`. Success → navigate to `/tickets/{id}`. Validation error → banner (not treated as success).
4. If no users (seed not run) → message to run the seed script.

Component: `CreateTicketForm`.

## `/tickets/[id]` — Detail

1. Parallel load: `GET /tickets/:id` + `GET /users`.
2. **404** — dedicated not-found UI (back link to list).
3. **Other errors** — banner; no edit/status/comment panels.
4. On success, three interaction areas:

### Status actions

- Buttons only for **allowed next** statuses (web mirror of API allow-list).
- Click → `PATCH /tickets/:id/status` → refresh. Reject → banner; status unchanged after refresh.
- Terminal (`Closed` / `Cancelled`) → copy that no further transitions exist.

### Edit ticket

- Title, description, priority, assignee (including clear to Unassigned).
- Save → `PATCH /tickets/:id` → refresh. Errors in banner.

### Comments

- List existing comments (author name + timestamp).
- Add: author picker + message → `POST /tickets/:id/comments` → refresh.

Components: `StatusActions`, `EditTicketForm`, `CommentsSection`, badges/labels.

## Error / empty states (summary)

| Situation | UI |
|-----------|-----|
| API 400 on form / transition | `ErrorBanner` with API message/details |
| Unknown ticket id | Not-found panel |
| Search/filter no hits | Empty list message |
| No seeded users on create | Prompt to run seed |

## Out of scope in UI

Login, user management, pagination, comment edit/delete, bulk actions.
