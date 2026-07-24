# Reflection

## What I built

Core **Support Ticket Management System**: Express + Mongoose API (`apps/api`), Next.js + Tailwind web (`apps/web`), MongoDB (I ran against a **local** Mongo on this machine — Compose is documented in the repo, but Docker isn’t installed here so I never used it for the persistence check). Seeded users only (no auth). Create / list / detail / update tickets, status transitions through a fixed allow-list, comments, keyword search + status filter, Zod validation with a shared `400` error shape, and a 5×5 integration suite on the status machine. Stretch left alone.

The app is small on purpose. Most of the work was the lifecycle artifacts — requirements, contract, prompt logs, tests, review triage — not feature sprawl.

## How I used AI (across the lifecycle)

Primary tool: **Cursor** (Plan mode for planning/design proposals; Agent mode for building). Pattern was usually **propose → decide → write**, not “generate the repo.”

| Phase | What I actually did with AI |
|-------|-----------------------------|
| Context | Candidate Cursor rules first (no files), then write `.cursor/rules/support-ticket.mdc` after Zod / 400 decisions |
| Requirements | Drafted `requirements-analysis.md` under tight Core-only constraints; I corrected hedging on unknown-user status codes |
| Design | `design-notes` / `api-contract` / `data-model` in one pass, then several pushbacks (assignee optional, populate, regex search) |
| Implement | Thin slices: scaffold → status machine + tests → remaining routes → web |
| Test | Asked how to cover the machine properly; landed on importing production `statusTransitions.js` and a full matrix |
| Debug | One real UI bug (search/Clear) after clicking around; also cleaned up a broken first test draft mid-implement |
| Review | Whole-repo PR-style review → triage → only H1/M2 (+ keep-in-sync comment); security severity pushback |
| Docs | README / setup when asked; empty markdown left alone until I named the file |

Prompt history is under `ai-prompts/` with Accepted / Changed / Rejected / Why. That format mattered more than perfect transcripts — it forced me to admit what I overrode.

## What AI helped with most

- **Turning the status machine into something testable.** Suggesting a 5×5 matrix and wiring HTTP tests against the real allow-list was faster than me hand-picking a few happy paths and calling it done.
- **Boilerplate that matched docs.** Once `api-contract.md` and `data-model.md` existed, scaffolding models, seed, routes, and Zod schemas was mostly mechanical and accurate enough to edit.
- **Surfacing review candidates.** The ranked findings list (`code-review-notes.md`) was useful even when I disagreed with severity — it gave me a checklist to argue with instead of a blank “is this fine?”
- **Durable context.** Rules + short `project-context.md` meant I didn’t re-explain Core scope and the transition table every chat (when I remembered to rely on them).

## What AI got wrong

Not abstract “hallucinations” — concrete misses I had to catch:

1. **Installed packages without asking, three times** — `express` / `mongoose` / `dotenv`, then `mongodb-memory-server`, then `zod`. The Cursor rule said ask first. The stack was already decided, so it felt “implied,” but the rule still applied. I logged it after the fact instead of stopping the agent. That’s on both of us.
2. **First transition test draft was broken** — wrong require paths from `apps/api/tests/` (resolved to `apps/src`), and it expected a `ticketState` module while production was `statusTransitions.js`. It didn’t fail usefully as an HTTP contract test until we threw the draft away.
3. **Recommended frontend id→name joins** from `/users` for list/detail. I overrode that and went with **API populate** `{ id, name }` so the UI couldn’t accidentally render ObjectIds. The first recommendation wasn’t crazy; it was the wrong default for this app.
4. **Designed search around a Mongo text index**, which is whole-word — `"log"` wouldn’t find `"login"`. I caught that and forced case-insensitive regex on title/description (fine at ~12 tickets). Same pass fixed a design-note slip naming the module `.ts` on a plain JS API.
5. **First contract required `assignedTo` on create** — over-constraint the spec didn’t ask for. I pushed back; optional/`null` landed.
6. **Review severity inflation** — H1 (unbounded free text) came in as a high/security-ish finding. I asked which items were real must-fix security flaws; answer was **none**. H1 walked back to hygiene. We still added max lengths, but not because it was a critical exploit.
7. **Search/Clear UX bug** — debounce/URL behavior was wrong after the first web pass. Automated tests never saw it; I found it by using the list page. AI fixed it quickly once I described the symptom, but discovery was manual.

Also: first requirements draft hedged unknown user as “400 or 404, pick one.” I had to nail that to 400-for-body / 404-for-missing-URL myself.

## How I validated AI output

- **Run the stack** — local Mongo, seed, API + web, click through create / update / comment / transitions / search. That’s how the search bug showed up.
- **`npm test`** — 28 tests, full transition matrix + malformed status + unknown id. Necessary, not sufficient.
- **Acceptance checklist** — including a late restart/persistence confirm against **local Mongo** (restart API; data still there). Compose volume path is in the docs; I didn’t run Compose for that check — Docker isn’t on this machine.
- **Reject / replace** — broken unit test draft deleted; replaced with integration suite importing production allow-list.
- **Triage reviews** — didn’t apply every finding; deferred drift tests / embedUser / broader validation automation (`review-fixes.md`).
- **Prompt logs** — Accepted/Changed/Rejected so “AI said so” didn’t become the decision record.

I did **not** have automated coverage for create/comment validation 400s or for the search UI. Those stayed manual. Pretending the 5×5 covered product UX would be lying.

## What I would improve next

- **Enforce ask-before-packages before install** — stop or require an explicit “yes, add X.” Logging slips afterward is not a control.
- **Click the UI earlier** — don’t wait until “API tests green” to discover filter bugs. One smoke path for search/Clear should have been on the done checklist next to `npm test`.
- **Challenge first design recommendations harder** — populate vs join, text index vs regex, required assignee: each needed a human override. I’d ask “what fails for the user?” before accepting the first architecture sketch.
- **Gate done on restart persistence in the same pass as tests** — I left that checkbox open until late, then confirmed on local Mongo rather than the documented Compose path.
- **Less severity theater in review prompts** — ask up front for “real security must-fix vs hygiene” so H1 doesn’t land as a fake blocker.

## Reusable workflow (prompts, rules, specs, templates)

Worth keeping on a real project:

- Always-on rules for invariants (error shape, domain machine, out-of-scope, ask-before-deps)
- Propose → decide → write, with docs before codegen for anything contract-shaped
- One production allow-list module that tests import
- Prompt history with Rejected/Why, not only happy-path “Accepted”
- Review triage with an explicit security pushback question

Not worth romanticizing: rules don’t stop package installs by themselves, and green integration tests don’t mean the search box works.
