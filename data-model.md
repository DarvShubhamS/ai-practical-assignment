# Data Model

MongoDB collections via Mongoose. Application-facing `id` is the string form of `_id` (ObjectId).

## Enums

| Name | Values |
|------|--------|
| Priority | `Low`, `Medium`, `High` |
| Status | `Open`, `In Progress`, `Resolved`, `Closed`, `Cancelled` |
| Role | Free string for seed data (e.g. `agent`, `admin`) — no auth in Core |

## User

Seeded only. No user-management UI or write APIs beyond seed scripts.

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `_id` | ObjectId | yes | Exposed as `id` |
| `name` | string | yes | |
| `email` | string | yes | Unique |
| `role` | string | yes | Display/seed metadata only |

### Indexes

- Unique index on `email`

---

## Ticket

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `_id` | ObjectId | yes | Exposed as `id` |
| `title` | string | yes | |
| `description` | string | yes | |
| `priority` | string (Priority enum) | yes | |
| `status` | string (Status enum) | yes | Default `Open` on create; changes only via transition endpoint |
| `assignedTo` | ObjectId → User \| null | no | Optional on create; omit/`null` = unassigned. If set, must reference an existing user |
| `createdBy` | ObjectId → User | yes | Set on create; not changed by field PATCH in Core |
| `createdAt` | Date | yes | |
| `updatedAt` | Date | yes | |

### Indexes

- Index on `status` (status filter)

Keyword search (`q`) uses a **case-insensitive regex** on `title` and `description` (partial matches, e.g. `log` finds `login`). No Mongo text index — text search is whole-word only and is a poor fit for this small dataset.

### API populate

List/detail/create/update ticket responses populate `createdBy` and `assignedTo` as `{ id, name }` (or `assignedTo: null`). Stored values remain ObjectIds.

---

## Comment

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `_id` | ObjectId | yes | Exposed as `id` |
| `ticketId` | ObjectId → Ticket | yes | |
| `message` | string | yes | Non-empty |
| `createdBy` | ObjectId → User | yes | Comment author |
| `createdAt` | Date | yes | |

No `updatedAt` — comments are append-only in Core (no edit/delete).

### Indexes

- Index on `ticketId` (load comments for a ticket)

### API populate

Comment responses populate `createdBy` as `{ id, name }`.

---

## Relationships

```
User 1 ─── * Ticket (as createdBy)
User 1 ─── * Ticket (as assignedTo, optional)
User 1 ─── * Comment (as createdBy)
Ticket 1 ─── * Comment (via ticketId)
```

Referential checks for user ids on write are enforced in the API (unknown user → `400`), not by MongoDB foreign keys.
