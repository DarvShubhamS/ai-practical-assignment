# AI prompts — code review

Prompt history for the PR-style review and follow-up fixes. Summaries, not verbatim transcripts. Headings match the assignment: Prompt, Response, Accepted, Changed, Rejected, Why.

Full findings: `code-review-notes.md`. What landed vs deferred: `review-fixes.md`.

---

## Whole-repo PR review

### Prompt

Review the whole repo like you’d review a PR — security, validation gaps, error handling, anything inconsistent, business logic sitting where it shouldn’t be. Rank by severity and say what you’d change and why.

### Response

Ranked findings (H1 unbounded free text; M2 create/comment not `.strict()`; M3 latent `embedUser`; M4 duplicated transition map; M5 narrow automated tests; L6–L9 polish). Architecture called out as sound: thin routes → services → models, Zod at edge, domain status module, shared error shape, escaped regex, no committed secrets. No critical exploit for Core scope.

### Accepted

- Overall structure and severity framing
- Recording findings in `code-review-notes.md`

### Changed

- Severity of H1 later walked back on security pushback (see below) — still fixed as hygiene

### Rejected

- Treating missing auth as a Core defect (Stretch by design)
- Broad refactors unrelated to findings

### Why

- Wanted a defect-first pass before claiming Core done; kept Stretch out of scope

---

## Triage: fix now vs follow-up

### Prompt

Which of these actually need fixing now and which would you leave as follow-ups? Core’s done and I don’t want to add work that doesn’t change anything and can be migrated.

### Response

**Fix now:** H1 (max lengths) and M2 (`.strict()` on create/comment) — small, real contract gaps, no migration. **Follow-up:** M3–M5, L6–L9 (latent, insurance, Express-5 landmine, polish).

### Accepted

- Ship only H1 + M2 (+ keep-in-sync comment for M4)
- Leave the rest documented as follow-ups

### Changed

- Narrowed from “fix everything interesting” to two schema edits + one comment

### Rejected

- Validation-path test suite, `embedUser` guard, drift test, CORS `Vary`, graceful shutdown as must-do now

### Why

- Core is done; avoid busywork that doesn’t change runtime behavior users hit today

---

## Security pushback

### Prompt

Which one has major security impacts and flaws as per your review that must be fixed?

### Response

**None.** Closest was H1 (mild DoS / unbounded storage) — hygiene, not auth bypass, injection, or data exfil. Explicit checks (escaped regex, fixed CORS origin, no secrets, status not bypassable via field PATCH, React text rendering) were OK for Core.

### Accepted

- Walk H1 back from “High / must-fix security” to hygiene
- Record the pushback under the verdict in `code-review-notes.md`

### Changed

- Framing of H1 in notes/docs to match the pushback

### Rejected

- Blocking Core on review findings as security must-fixes

### Why

- Honest severity matters for the assignment narrative; don’t inflate mild validation gaps into “security blockers”

---

## Apply H1 / M2 + docs; verify `.strict()`

### Prompt

Do H1 and M2, add the keep-in-sync comment on the frontend map, then write `code-review-notes.md` and `review-fixes.md`. Later: confirm create with extra `status` field 400s; run tests.

### Response

- `ticketSchemas.js`: title/description/message max lengths; `.strict()` on create + comment
- Web `statusTransitions.ts`: keep-in-sync comment
- Docs written; live `POST /tickets` with `status: "Closed"` → **400** unrecognized key; `npm test` → 28 passed

### Accepted

- Hygiene fixes + verification + review artifacts

### Changed

- Create body no longer silently drops unknown keys

### Rejected

- Expanding into follow-up items in the same pass

### Why

- Closes the two agreed gaps and proves `.strict()` with a real request
