# AI prompts — planning

Prompt history from early planning sessions. Summaries, not verbatim transcripts. Each entry uses the assignment headings: Prompt, Response, Accepted, Changed, Rejected, Why.

---

## Cursor rules — candidate list

### Prompt

Propose what should go in a Cursor rules file for this project — domain facts and conventions so I don’t re-explain context every chat. Stack: API = Node + Express + Mongoose + MongoDB; web = Next + Tailwind. Give a list of candidate rules with a one-line reason each, mark which come from the spec and which are opinion. Do not create files yet.

### Response

Long candidate list: spec items (entities, Core features, status machine, no auth, validation/errors, integration tests, no secrets, artifact locations) and opinion items (monorepo layout, stack choices, shared types, env Mongo, status-machine module, “consistent” error shape, search params, ask before dependencies, don’t auto-fill empty markdown, Stretch opt-in). Suggested a shorter “must include” subset. Advised not to paste full schemas into rules.

### Accepted

- Spec-backed domain rules (entities, Core scope, no auth, status machine, tests, no secrets).
- Stack layout (`apps/api` / `apps/web`, Express owns persistence).
- Ask before adding packages; don’t write into empty markdown artifacts (override only when I ask to fill a specific file).
- Keep rules short; point to docs for long field lists later.

### Changed

- Nothing written yet in this step — proposal only. Later turns turned the subset into files (see entries below).

### Rejected

- Creating rule files in this step.
- Putting long pasted schemas / UI aesthetics / day-by-day schedule into rules.

### Why

- Spec vs opinion labels made it clear what was mandatory vs preference.
- File write waited until validation decisions (Zod, 400) were settled so the rules wouldn’t be rewritten immediately.

---

## Validation approach

### Prompt

Spec says the backend must reject invalid input. What would you use for that in Express, and does it need to be a rule?

(Related in the same planning arc: how to run Mongo locally with minimal setup — Compose for Mongo; that mainly fed NFRs later.)

### Response

Prefer Zod (+ small middleware) over Joi / express-validator / Mongoose-only. Split request validation (Zod) from domain rules (status machine module). Put one or two lines in Cursor rules. Soft-suggested HTTP 409 for invalid transitions vs 400 for shape errors.

### Accepted

- Zod at the Express route edge.
- Status machine in a dedicated domain module, not “just a Zod enum.”
- Encode validation approach in Cursor rules so it isn’t re-litigated every chat.

### Changed

- Error shape later spelled out explicitly as `{ error: { code, message, details } }` instead of “consistent” (done when writing/fixing rules).

### Rejected

- HTTP 409 for invalid transitions — all API rejections use 400 so everything rejected looks the same.
- Relying on Mongoose alone for request validation.

### Why

- One status code for all rejects is simpler for UI and docs.
- Zod gives clear 400s and types; domain transitions still need an explicit allow-list.

---

## Cursor rules — write and fix

### Prompt

Go with Zod; make invalid transitions 400 not 409; add those two lines to the rules and write the file.

Follow-up: transitions section incomplete — add that anything not in the list is rejected (including same status), Closed and Cancelled are terminal; add ticket fields and priority values; spell out the error shape; restore ask-before-packages and don’t-fill-empty-markdown (dropped from the first write).

### Response

First write: `tool-specific/cursor-workflow/cursor-rules-or-instructions.md` and `.cursor/rules/support-ticket.mdc` with Zod, 400, stack, Core domain, tests — but transitions only listed allowed edges; error shape said “consistent”; package/empty-md rules missing; no ticket field/priority detail.

Second write: expanded transitions (reject everything else, terminal states), ticket fields + `Low`/`Medium`/`High`, concrete error shape, dependencies/docs rules restored. Both files kept in sync.

### Accepted

- Dual location: assessment artifact + `.cursor/rules` with `alwaysApply: true`.
- Zod + 400 for all rejects including transitions.
- Full transition rules, ticket fields, priorities, error shape, ask-before-package, don’t fill empty markdown.

### Changed

- First written rules rewritten after pushback to include terminal/same-status reject text, fields/priorities, concrete error shape, and the two dropped rules.

### Rejected

- Leaving error shape as vague “consistent.”
- Listing only allowed transitions without stating the reject-all-else / terminal / same-status rules.
- Shipping the first draft without the dependency and empty-markdown rules.

### Why

- Incomplete rules would make the agent invent gaps (409, missing fields, filling my empty docs).
- Assessment wants the Cursor workflow artifact; `.cursor/rules` is what actually loads in chat.

---

## Requirements analysis

### Prompt

Write `requirements-analysis.md` based on the requirements work: functional requirements one per Core feature (numbered); NFRs only what matters; assumptions the spec doesn’t state; PO questions; edge cases around status transitions. Proportionate small internal tool — no pagination, no auth, nothing the spec doesn’t ask for; if something advanced is worth adding, say why instead of putting it in. Override the empty-markdown rule for this file.

Follow-up three fixes: unknown user id → always 400 not “400 or 404 pick one”; reword Closed/Cancelled editable assumption so it’s an interim call pending PO Q3; FR-6 must say comments have an author from seeded users.

### Response

Plan then first draft: Core understanding; FR 1–10; NFRs (400 shape, 404 for missing ticket, integration tests, Compose/local Mongo, durability); assumptions; PO questions; transition table + other edge cases including “unknown user — 400 or 404, pick one.” Stretch/RBAC noted as discuss-later, not a requirement.

After feedback: unknown user (and comment author) → 400; assumption reworded as interim call; FR-6 updated with author from seeded users.

### Accepted

- Overall structure and Core-only scope.
- FR/NFR split and transition edge-case section.
- 404 only when the URL resource (ticket) is missing; body validation stays 400.
- PO question 3 (lock vs edit terminal tickets) kept open.
- Stretch/RBAC left as a note, not a requirement.

### Changed

- Assumption on Closed/Cancelled editability reworded to show an interim decision pending PO, not an unnoticed contradiction with Q3.
- FR-6 expanded to include comment author from seeded users.
- Unknown-user edge case tightened to 400 only.

### Rejected

- Hedging unknown user as “400 or 404, pick one.”
- Auth, pagination, and other non-spec features as requirements.
- Treating the first FR-6 wording (“add comments”) as enough.

### Why

- Bad user id in the body is invalid input (400); 404 is for missing URL resources — keeps API semantics clear.
- Assumptions and PO questions can coexist if the assumption is explicitly provisional.
- Comment author is part of the data model the UI/API must support, same pattern as ticket creator.
