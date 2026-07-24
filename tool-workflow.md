# Tool workflow (Part A)

Answers to the Part A checklist in the assessment guide, one by one, with examples from this Support Ticket repo. Prompt logs live under `ai-prompts/`. Always-on Cursor rules: `.cursor/rules/support-ticket.mdc`.

Recurring method across phases: **propose → decide → write** (e.g. rules candidate list before creating files; design docs before routes; review findings before hygiene fixes). AI drafts options; I lock decisions; then codegen or doc writes.

---

## 1. Primary AI tool used

**Cursor** (Plan mode for planning/design proposals; Agent mode for building; project rules + in-IDE edits).

Not used as a black-box paste-and-hope generator: work was sliced by phase (planning → design → implement → test → debug → review → docs), with durable markdown and code left between chats so context didn’t reset every time.

Supporting Cursor-specific copies: `tool-specific/cursor-workflow/` (`project-context.md`, `spec.md`, `tasks.md`, `acceptance-criteria.md`, `tool-usage-notes.md`, `cursor-rules-or-instructions.md`).

---

## 2. How you provide project context to the tool

Three layers, short → long:

| Layer | What | Example |
|-------|------|---------|
| Always-on rules | Domain + conventions that must not drift | `.cursor/rules/support-ticket.mdc` — Zod at route edge, all rejects `400` + `{ error: { code, message, details } }`, status allow-list, Core-only, ask-before-packages, don’t fill empty markdown until asked |
| Session briefs | Thin pointers for a new chat | `tool-specific/cursor-workflow/project-context.md`, `spec.md` |
| Deep docs | Field lists, endpoints, plans | `requirements-analysis.md`, `api-contract.md`, `data-model.md`, `design-notes.md`, `acceptance-criteria.md` |

**How it was set up:** first asked for a *candidate* rules list (spec vs opinion, no files yet) — see `ai-prompts/planning.md`. Only after Zod + “invalid transitions are 400” were decided did we write the rules file, so it wouldn’t be rewritten immediately.

**In a later chat** the minimal attach set was: rules (or `project-context.md`) + the one root doc for the task (e.g. `api-contract.md`) + an explicit “Core only / don’t fill empty md unless I name the file” if rules weren’t loading.

---

## 3. How you use AI for requirement analysis

AI drafted `requirements-analysis.md` from the PDF Core features, under tight constraints I set:

- One numbered FR per Core feature; lean NFRs only
- Explicit assumptions the spec doesn’t state; PO questions; status-transition edge cases
- No auth, pagination, or Stretch unless I asked — “if something advanced is worth adding, say why instead of putting it in”

**Judgment calls (not just “keep Core”):**

- First draft hedged unknown user id as “400 or 404, pick one.” I forced **always 400** for bad ids in the body; **404 only** when the ticket in the URL is missing — so validation vs not-found stay distinct.
- FR-6 tightened so comments require an author from seeded users (not “add a message” alone).
- Closed/Cancelled field-editability left as an **interim assumption** pending a PO question, not silently locked in as if the spec said so.
- Status-machine edge cases (same-status, skip-ahead, terminal sources) called out early → later drove the domain module and 5×5 tests.

Prompt log: `ai-prompts/planning.md` (requirements entry) → artifact: `requirements-analysis.md`.

---

## 4. How you use AI for planning and design

**Planning**

- Phased build order in `implementation-plan.md` (API scaffold → status machine + tests → remaining routes → web → search fix → review hygiene).
- Validation decision first: Zod at the edge; status machine as its *own* module (not “just a Zod enum”); all rejects HTTP 400 (rejected the agent’s soft suggest of 409 for illegal transitions).

**Design (iterated, not one clean pass)**

- Asked for `design-notes.md`, `api-contract.md`, and `data-model.md` together so implementation wouldn’t invent endpoints.
- Status is a separate `PATCH /tickets/:id/status` so field updates can’t bypass the machine; status on the field PATCH body was rejected.
- Agent added `GET /users` as a read-only picker — not a numbered FR; kept it for create/comment UI.
- **Pushback:** first contract required `assignedTo` on create. I asked whether filing before assign is normal; we made assignee optional/`null`, still `400` if present but unknown.
- **Override:** agent first recommended frontend join of ids → names from `/users`; I chose **API populate** `{ id, name }` so list/detail can’t accidentally render raw ObjectIds.
- **Search:** rejected Mongo text index (whole-word only; `"log"` misses `"login"`). Case-insensitive regex on title/description at ~12-ticket scale. Also corrected a design-note slip (`statusTransitions.ts` → `.js`).
- **Tradeoff kept for Core:** web mirrors the allow-list for buttons (`apps/web/lib/statusTransitions.ts`); API module remains source of truth. Keep-in-sync comment only — no shared package or drift test (follow-up).

Prompt logs: `ai-prompts/planning.md`, `ai-prompts/design.md`.

---

## 5. How you use AI for code generation

Thin, doc-driven slices — not “generate the whole app”:

1. API scaffold + models + seed from `data-model.md` → `apps/api`, `database/seed.js`, Compose
2. Status machine module + mandatory integration tests
3. Remaining routes from `api-contract.md` (Zod schemas, services, populate names)
4. Next.js web — list (`app/page.tsx` + `TicketFilters`), create form, detail (fields, status actions, comments), shared API client / error display for `400`/`404`
5. Docs when asked — README run path and setup notes (`ai-prompts/documentation.md`); empty assignment markdown left alone until I named the file

**Guardrails / rejects in practice:** Core only; persistence on Express not Next handlers; no Stretch endpoints; don’t auto-fill empty markdown; ask before packages (see slip below).

**Honest miss:** ask-before-packages was violated three times (`express`/`mongoose`/`dotenv`, `mongodb-memory-server`, `zod`) — logged in `ai-prompts/implementation.md`. Stack was already decided; still should have asked.

Prompt logs: `ai-prompts/implementation.md`, `ai-prompts/documentation.md`.

---

## 6. How you validate AI-generated code

Checks used on this repo:

1. **Run it** — local Mongo (`MONGODB_URI`), seed, API/web `npm run dev`, exercise create/list/detail/transitions/search in the UI. (Compose is documented for others; Docker isn’t installed on the machine I used.)
2. **Automated suite** — `cd apps/api && npm test` (28 tests: full 5×5 + malformed status + unknown id). See `test-results.md`.
3. **Acceptance checklist** — tick against root / Cursor `acceptance-criteria.md` (validation 400s, UI errors, etc.).
4. **Review triage** — PR-style review then *only* fix agreed items (`review-fixes.md`: title/description max lengths, `.strict()` on create/comment, keep-in-sync comment on web transition map). Deferred latent/`M5` follow-ups instead of rubber-stamping every suggestion.
5. **Prompt discipline** — each `ai-prompts/*` entry records Accepted / Changed / Rejected / Why so bad drafts don’t silently become “done.”

Example reject: first transition test draft (`ticketState.test.js` with wrong paths / wrong module name) was thrown away and replaced with HTTP integration tests against production `statusTransitions.js`.

**Restart persistence:** confirmed manually against **local Mongo** — restart API; previously created tickets/comments still present. Compose volume path remains in README/setup for machines with Docker; I didn’t run Compose for this check. Ticked on root and Cursor `acceptance-criteria.md`.
---

## 7. How you use AI for testing

Asked how to structure coverage so it wasn’t a few cherry-picked cases (`ai-prompts/testing.md`). Outcome:

- Treat the machine as a **table**: exhaustive 5×5 over `Open` / `In Progress` / `Resolved` / `Closed` / `Cancelled`
- Tests **import** `apps/api/src/domain/statusTransitions.js` — no second allow-list
- Direct DB insert into `from` status; `PATCH …/status`; assert 200+persist or 400+unchanged
- Malformed status → 400 and unknown id → 404 outside the matrix

Strategy doc: `test-strategy.md`. Implementation: `apps/api/tests/statusTransitions.test.js`.

AI proposed the matrix shape; I required production allow-list as source of truth and integration-over-unit after the broken first draft.

---

## 8. How you use AI for debugging

Pattern: **symptom → minimal repro → one-file fix → verify**.

Only one real **product** bug in Core UI; the second row is implementation spillover caught while building tests (not a user-facing failure after ship).

| Issue | Kind | What I told the agent | What landed |
|-------|------|----------------------|-------------|
| Search / Clear | Product bug | Clear empties input but list doesn’t update until Enter; typing does nothing — debounce URL updates; Clear must reset immediately | `TicketFilters.tsx` — 300ms debounce on `q`, instant Clear to `/`, status applies immediately |
| Broken first transition test draft | Implement spillover | (caught mid-step; wrong paths / wrong module name) | Replaced with HTTP + memory Mongo suite against production allow-list; fixed `npm test` glob |

Logged in `debugging-notes.md` and `ai-prompts/debugging.md`. Did not ask for a list-page rewrite — only the filter behavior that was wrong. Env nits (Compose up, `.env` from example) stayed process notes, not code changes.

---

## 9. How you use AI for code review

Asked for a whole-repo PR-style review (security, validation gaps, misplaced domain logic), ranked by severity (`ai-prompts/code-review.md` → `code-review-notes.md`).

Then **triaged**, didn’t auto-apply everything:

- Fixed now: unbounded free text max lengths; `.strict()` on create/comment; keep-in-sync comment on web transition map
- Pushed back: asked which findings were real **must-fix security** — answer was **none**; H1 walked back to hygiene (mild unbounded storage), not auth bypass / injection
- Deferred: embedUser harden, automated web↔API drift test, broader validation automation, CORS/Express-5 polish (`review-fixes.md`)

Judgment call: AI finds candidates; I decide severity and scope so Core doesn’t balloon into Stretch. Same propose → decide → write pattern as rules and design.

---

## 10. What information you avoid sharing unnecessarily with AI tools

**Shared when needed:** the assessment PDF once (to scaffold structure / Core scope); workspace source and markdown the agent already has via the project; short task prompts that point at docs by path instead of pasting whole files.

**Not shared / not committed:**

- **Secrets / env values** — never paste real `.env` contents or credentialed URIs into chat; repo has `.env.example` only; `.gitignore` excludes `.env` / `.env.local`
- **Production or customer data** — seeded demo users/tickets only
- **Remote / CI credentials** — not in prompts or artifacts
- **Oversized re-dumps** — don’t re-paste the full PDF every chat; prefer rules + `project-context.md` + one task doc
- **Real PII** — wouldn’t paste employee directories into chats for a real deployment of this pattern

Cursor can still read open workspace files — so the control is keeping secrets out of the repo and out of attached paths, not only out of the prompt text.

---

## 11. How you would reuse this workflow in a real project

Same shape, tighter ops:

1. **Rules early** — encode stack, error shape, domain invariants, “ask before deps,” out-of-scope list in `.cursor/rules` (or equivalent) once product decisions settle.
2. **Docs before codegen** — requirements → contract/model → thin implement slices that cite those docs.
3. **One source of truth for domain rules** — like `statusTransitions.js` here; tests import it; UI may mirror with an explicit keep-in-sync note.
4. **Mandatory tests for the judgment piece** — whatever the “signature” business rule is (here: status machine), cover it with an exhaustive matrix before declaring done.
5. **Debug and review with triage** — minimal fixes for real bugs; severity pushback; defer non-blockers to a backlog instead of merging every AI suggestion.
6. **Prompt / decision log** — keep Accepted/Rejected/Why for non-obvious calls (validation status codes, scope cuts) so the next engineer (or chat) doesn’t re-litigate.
7. **Secrets stay out** — examples and seed only; real credentials via a secret store, never in chat or git.

For a larger codebase I would still keep chats task-scoped (one feature or one bug), attach only the relevant module docs, and refuse Stretch-sized “while you’re at it” expansions unless product asks.

**Concrete change next time:** enforce ask-before-packages *before* install (stop the agent or require an explicit “yes, add X”) — the three slips here were predictable and shouldn’t have needed a post-hoc log entry. Gate “done” on both `npm test` and a restart/persistence check in the same pass (done here after a late manual confirm).

---

## Related artifacts

| Doc | Role |
|-----|------|
| `ai-prompts/*` | Phase prompt history (Accepted / Changed / Rejected / Why) |
| `tool-specific/cursor-workflow/tool-usage-notes.md` | Practical Cursor friction and patterns |
| `implementation-plan.md` | Build order |
| `test-strategy.md` / `test-results.md` | How and what was tested |
| `code-review-notes.md` / `review-fixes.md` | Review findings and what shipped |
| `debugging-notes.md` | Bugs and fixes |
