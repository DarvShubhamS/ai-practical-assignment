# API Contract

Base URL: API root (e.g. `http://localhost:4000`). JSON request/response.

Shared error body (all failures below use this shape):

```json
{ "error": { "code": "string", "message": "string", "details": null } }
```

`details` may be `null` or a field-level object/array. Validation and illegal transitions → **400**. Missing ticket in the URL → **404**.

### Embedded user (populate)

Ticket and comment responses **populate** user references. Stored in Mongo as ObjectIds; API returns:

```json
{ "id": "…", "name": "…" }
```

Applies to ticket `createdBy`, ticket `assignedTo` (or `null` when unassigned), and comment `createdBy`. Requests still send user ids as strings.

---

## GET /users

**Purpose:** List seeded users for creator / assignee / comment-author pickers (read-only; not user management).

### Request

No body. No query params required.

### Response `200`

```json
[
  { "id": "…", "name": "…", "email": "…", "role": "…" }
]
```

### Rejects

None beyond generic server errors. No create/update/delete on this resource in Core.

---

## GET /tickets

**Purpose:** List tickets; optional keyword search and status filter.

### Request

Query:

| Param | Type | Required | Notes |
|-------|------|----------|--------|
| `q` | string | no | Case-insensitive partial match on `title` and `description` (regex; not Mongo text search) |
| `status` | string | no | One of `Open`, `In Progress`, `Resolved`, `Closed`, `Cancelled` |

### Response `200`

```json
[
  {
    "id": "…",
    "title": "…",
    "description": "…",
    "priority": "Low",
    "status": "Open",
    "assignedTo": { "id": "…", "name": "…" },
    "createdBy": { "id": "…", "name": "…" },
    "createdAt": "…",
    "updatedAt": "…"
  }
]
```

`assignedTo` is `null` when the ticket is unassigned. Empty array if no matches (not an error).

### Rejects

| Case | Status | Example `code` |
|------|--------|----------------|
| `status` present but not a valid status enum | `400` | `VALIDATION_ERROR` |

---

## POST /tickets

**Purpose:** Create a ticket. Status is always set to `Open` by the server (client does not choose initial status).

### Request

```json
{
  "title": "string",
  "description": "string",
  "priority": "Low | Medium | High",
  "createdBy": "userId",
  "assignedTo": "userId"
}
```

`assignedTo` is **optional** (omit or `null` to file unassigned). `createdBy` is required. When `assignedTo` is present, it must be an existing user id.

### Response `201`

Full ticket object (same shape as list item, with populated users), `status`: `Open`.

### Rejects

| Case | Status | Example `code` |
|------|--------|----------------|
| Missing/empty `title`, `description`, `priority`, or `createdBy` | `400` | `VALIDATION_ERROR` |
| `priority` not `Low` / `Medium` / `High` | `400` | `VALIDATION_ERROR` |
| `createdBy` not an existing user | `400` | `VALIDATION_ERROR` |
| `assignedTo` present but not an existing user | `400` | `VALIDATION_ERROR` |

---

## GET /tickets/:id

**Purpose:** Ticket detail including comments.

### Request

Path: `id` — ticket id.

### Response `200`

```json
{
  "id": "…",
  "title": "…",
  "description": "…",
  "priority": "Medium",
  "status": "In Progress",
  "assignedTo": { "id": "…", "name": "…" },
  "createdBy": { "id": "…", "name": "…" },
  "createdAt": "…",
  "updatedAt": "…",
  "comments": [
    {
      "id": "…",
      "ticketId": "…",
      "message": "…",
      "createdBy": { "id": "…", "name": "…" },
      "createdAt": "…"
    }
  ]
}
```

`assignedTo` may be `null`.

### Rejects

| Case | Status | Example `code` |
|------|--------|----------------|
| No ticket with this `id` | `404` | `NOT_FOUND` |

---

## PATCH /tickets/:id

**Purpose:** Update non-status fields only (`title`, `description`, `priority`, `assignedTo`).

### Request

```json
{
  "title": "string",
  "description": "string",
  "priority": "Low | Medium | High",
  "assignedTo": "userId"
}
```

All fields optional, but at least one must be present. **`status` is not allowed** on this endpoint. `assignedTo` may be set to a user id or cleared with `null`.

### Response `200`

Updated ticket object with populated users (comments array optional).

### Rejects

| Case | Status | Example `code` |
|------|--------|----------------|
| No ticket with this `id` | `404` | `NOT_FOUND` |
| Empty body / no updatable fields | `400` | `VALIDATION_ERROR` |
| Invalid `priority` | `400` | `VALIDATION_ERROR` |
| Empty `title` or `description` when provided | `400` | `VALIDATION_ERROR` |
| `assignedTo` present (non-null) but not an existing user | `400` | `VALIDATION_ERROR` |
| Body includes `status` | `400` | `VALIDATION_ERROR` |

---

## PATCH /tickets/:id/status

**Purpose:** Change status through the state machine only.

### Request

```json
{ "status": "Open | In Progress | Resolved | Closed | Cancelled" }
```

### Response `200`

Updated ticket with new `status`.

### Rejects

| Case | Status | Example `code` |
|------|--------|----------------|
| No ticket with this `id` | `404` | `NOT_FOUND` |
| Missing/invalid `status` enum | `400` | `VALIDATION_ERROR` |
| Transition not in allow-list (same status, skip-ahead, backward, from Closed/Cancelled, etc.) | `400` | `INVALID_TRANSITION` |

On `INVALID_TRANSITION`, persisted status remains unchanged.

**Allowed transitions:** Open → In Progress | Cancelled; In Progress → Resolved | Cancelled; Resolved → Closed.

---

## POST /tickets/:id/comments

**Purpose:** Add a comment to a ticket.

### Request

```json
{
  "message": "string",
  "createdBy": "userId"
}
```

### Response `201`

```json
{
  "id": "…",
  "ticketId": "…",
  "message": "…",
  "createdBy": { "id": "…", "name": "…" },
  "createdAt": "…"
}
```

### Rejects

| Case | Status | Example `code` |
|------|--------|----------------|
| No ticket with this `id` | `404` | `NOT_FOUND` |
| Missing/empty `message` or `createdBy` | `400` | `VALIDATION_ERROR` |
| `createdBy` not an existing user | `400` | `VALIDATION_ERROR` |

No comment edit/delete endpoints in Core.
