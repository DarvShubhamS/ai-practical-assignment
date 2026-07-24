# AI prompts — design

Prompt history for design docs (`design-notes.md`, `api-contract.md`, `data-model.md`). Summaries, not verbatim transcripts. Headings match the assignment: Prompt, Response, Accepted, Changed, Rejected, Why.

---

## Design docs (architecture, API, data model)

### Prompt

Write `design-notes.md`, `api-contract.md`, and `data-model.md`. Design notes: architecture, validation, error handling, where the state machine sits and why it’s on its own. API contract: endpoints, request/response, what each rejects. Data model: the three schemas with fields and indexes. Don’t add endpoints we haven’t already got in the requirements.

### Response

- Design notes: web → Express API → Mongo; Zod at the edge; status machine as its own module (`statusTransitions.ts`); separate status endpoint from field PATCH; `GET /users` justified as picker support for create/comment.
- API contract: `GET /users`, ticket CRUD-ish list/create/get/patch, `PATCH …/status`, `POST …/comments`; `assignedTo` required on create; user refs returned as raw ids.
- Data model: User / Ticket / Comment; `assignedTo` required; text index on title+description for `q`, plus status and ticketId indexes.

### Accepted

- Core endpoint set (including read-only `GET /users` for pickers).
- Status changes only via dedicated endpoint + pure allow-list module.
- Error shape and 400 vs 404 split.
- Populate decision and optional assignee came in follow-ups (below), not this first draft.

### Changed

- Follow-up edits for optional `assignedTo`, populate `{ id, name }`, `.js` module name, and regex search (see entries below).

### Rejected

- Extra Stretch endpoints (pagination, auth, comment edit/delete, user CRUD).
- Putting status on the field PATCH body.

### Why

- Spec Core features map cleanly to this API surface; status isolation keeps the machine unavoidable for every status write.

---

## `assignedTo` optional on create

### Prompt

Is `assignedTo` actually required on create? Seems normal to file a ticket before you assign it.

### Response

Agreed it shouldn’t be required — spec lists the field and update-assignee, not “must assign on create.” Recommended optional/`null` on create; still validate when present (existing user → else `400`); `createdBy` stays required.

### Accepted

- `assignedTo` optional on create (omit or `null`).
- If present, must reference an existing user (`400` if not).
- PATCH can set or clear assignee with `null`.

### Changed

- Updated `api-contract.md`, `data-model.md`, and `acceptance-criteria.md` so create-without-assignee is allowed and documented.

### Rejected

- Keeping `assignedTo` required on create (first contract draft).

### Why

- Filing before assignment is normal support workflow; forcing an assignee on create was an over-constraint we invented, not a spec rule.

---

## Populate vs frontend mapping

### Prompt

List/detail return `assignedTo` and `createdBy` as ids, so the UI would show an ObjectId instead of a name. Should the API populate them or should the frontend map them from `/users`?

### Response

Laid out both options. First recommendation was **frontend maps from `/users`** (thin payloads, picker list already loaded). Populate presented as the alternative if we want display-safe responses.

### Accepted

- **Populate** on ticket/comment responses: embedded `{ id, name }` for `createdBy`, `assignedTo` (or `null`), and comment `createdBy`.
- Requests still send user ids; `GET /users` remains for pickers.

### Changed

- Overrode the first recommendation (frontend join) after I chose populate so the UI can’t accidentally render a raw id; one populate in the query is enough.
- Docs updated (`api-contract`, `data-model`, `acceptance-criteria`) to require names in list/detail/comments.

### Rejected

- Frontend-only id → name mapping as the display strategy.
- Embedding full user documents (email/role) on every ticket — only `id` and `name`.

### Why

- Safer UX for a small app: responses are already displayable. Pickers still use `/users`; list/detail don’t depend on the client remembering to join.

---

## Search: text index vs regex

### Prompt

Design notes said `statusTransitions.ts` but the API is plain JS — should be `.js`. Also the text index won’t work for the search we want: Mongo text search is whole-word, so `"log"` won’t find `"login"`. Use a case-insensitive regex instead; only ~12 tickets anyway. Fix data-model and anywhere else that mentions the text index.

### Response

(Applied as directed.)

### Accepted

- Module path example: `statusTransitions.js`.
- Keyword `q`: case-insensitive regex on `title` and `description` (partial match).
- Index on `status` (and comment `ticketId`) only — no text index.

### Changed

- `design-notes.md`, `data-model.md`, `api-contract.md` updated to regex search and `.js`.

### Rejected

- Mongo text index as the search strategy.

### Why

- Text indexes don’t do substring match; regex is fine at this data size and matches how people expect a simple keyword box to behave.
- Stack is plain JS on the API — `.ts` in the design note was a slip.
