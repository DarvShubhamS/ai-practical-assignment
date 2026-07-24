# AI prompts — planning

Prompt history from early planning sessions (repo conventions, validation approach, requirements analysis). Grouped by workstream. Summaries, not verbatim transcripts.

---

## 1. Cursor rules file

### What I asked

After scaffolding the repo, I asked for a **proposal** of what should go in a Cursor rules file — domain facts and conventions so I would not re-explain context every chat. Stack was already decided: API = Node + Express + Mongoose + MongoDB; web = Next + Tailwind. I wanted a **list of candidate rules** with a one-line reason each, marked **spec vs opinion**, and **no files created yet**.

Later I asked to write the file once we had settled validation (Zod, 400 for transitions). Still later I asked for fixes to the rules content itself.

### What came back (first pass)

A long candidate list covering:

- Spec items: entities, Core features, status machine, no auth in Core, validation/errors, integration tests, no secrets, artifact locations
- Opinion items: monorepo layout, stack choices, shared types, env-based Mongo, status-machine module, error shape (only described as “consistent”), search query params, ask before dependencies, don’t auto-fill empty markdown, Stretch opt-in

Also a “must include” subset suggestion and advice not to paste full schemas into rules.

### What I kept

- Spec-backed domain (entities, Core scope, no auth, status machine, tests, no secrets)
- Stack layout (`apps/api` / `apps/web`, Express owns persistence)
- Zod at the Express edge (decided in the validation thread, then baked into rules)
- Ask before adding packages
- Don’t write into empty markdown artifacts (with an explicit override when I ask to fill a specific file)

### What I changed / pushed back on

1. **Invalid transitions as 409** — In the validation answer you suggested 409 or 400 for illegal transitions. I rejected that: **everything the API rejects is 400**, including invalid transitions, so the client and docs stay simple. That decision went into the rules.

2. **First written rules were incomplete** — After you wrote `cursor-rules-or-instructions.md` and `.cursor/rules/support-ticket.mdc`, I pushed back:
   - Transitions section only listed allowed edges; it did **not** say anything not on the list is rejected (including **same status**), or that **Closed** and **Cancelled** are **terminal**.
   - Ticket **fields** and **priority** values (`Low` / `Medium` / `High`) were missing.
   - Error shape was only “consistent” — useless as a rule. I required the concrete shape `{ error: { code, message, details } }`.
   - Two earlier opinion rules had been **dropped** from the written file: **ask before adding any package**, and **don’t fill empty markdown**. I told you to put them back.

3. **Files written in two places** — Assessment artifact under `tool-specific/cursor-workflow/` plus `.cursor/rules/support-ticket.mdc` with `alwaysApply: true` so Cursor actually loads them. Content kept in sync after the pushback.

---

## 2. Validation question

### What I asked

How to handle backend validation given the spec requires rejecting invalid input. What to use in Express, and whether it needed to be a Cursor rule. Stack already Express.

Separately (same planning arc): how someone runs the app locally with Mongo without heavy setup — answered with Docker Compose for Mongo as the practical path; that informed NFRs later more than the rules file.

### What came back

- Prefer **Zod** (+ small middleware) over Joi / express-validator / Mongoose-only
- Split **request validation** (Zod) from **domain rules** (status machine module)
- Suggested putting one or two lines in rules (Zod at edge, transitions not only Zod)
- Soft-suggested **409** for invalid transitions vs **400** for shape errors

### What I kept

- Zod at the route edge
- State machine as a dedicated domain module, not “just a Zod enum”
- Document validation approach in Cursor rules so it isn’t re-litigated every chat

### What I changed / pushed back on

- **No 409** — I explicitly chose **400 for invalid transitions** so all API rejections look the same. You then wrote that into the rules.
- Error shape had to be **named**, not waved at as “consistent” (see rules pushback above).

---

## 3. Requirements analysis doc

### What I asked

Write `requirements-analysis.md` with:

- Functional requirements — **one per Core feature**, numbered
- Non-functional — **only what matters** for this small internal tool
- Assumptions the spec doesn’t state
- Questions I’d ask a product owner
- Edge cases around status transitions

Constraints: proportionate; **no pagination, no auth**, nothing the spec doesn’t ask for; if something advanced seemed worth adding, **say why** instead of sneaking it in as a requirement. Explicit override of the empty-markdown rule for this file.

You produced a plan first, then wrote the file.

### What came back (first full draft)

- Core option + short understanding
- FR 1–10 mapped to Core features
- NFRs: 400 + error shape, 404 for missing tickets, integration tests, Compose/local Mongo, durability
- Assumptions including seeded-user pickers, Open on create, priority/status casing, search on title/description, append-only comments, editable Closed/Cancelled, no pagination
- PO questions including lock-vs-edit on terminal tickets
- Transition table + rejection cases; other edge cases including unknown user as “400 or 404, pick one”

### What I kept

- Overall structure and Core-only scope
- FR/NFR split and transition edge-case section
- Distinction that **404 = URL resource missing**, validation/transition failures stay **400**
- PO question about whether Closed/Cancelled should stay editable (question 3)

### What I changed / pushed back on (three fixes)

1. **Unknown user id** — First draft hedged “400 or 404, pick one.” I rejected the hedge: go with **400**. Bad user id is in the **request body** (bad input). **404** is only when the thing in the **URL** doesn’t exist. Also apply that to comment author, not only assignee/creator.

2. **Assumption vs PO question 3** — Assumption said Closed/Cancelled stay editable “unless PO says otherwise,” which **contradicted** leaving it open as question 3. I kept **both**, but reworded the assumption so it’s clear I made an **interim call** and would still check with a PO — not that I forgot the ambiguity.

3. **FR-6** — First draft only said “add comments.” I required it to state that comments have an **author**, picked from **seeded users** the same way as ticket creator.

### Worth noting (not a rewrite request)

A Stretch/RBAC note under PO questions stayed as “discuss later / not Core” rather than becoming a requirement — that matched the “say why instead of putting advanced stuff in” instruction.
