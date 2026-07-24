# Final AI usage summary

Short end-to-end picture of how AI was used on this assessment. Detail and prompt logs: `tool-workflow.md`, `reflection.md`, `ai-prompts/*`.

## Tool and pattern

- **Tool:** Cursor (Plan mode for planning/design; Agent mode for building; project rules).
- **Pattern:** propose → decide → write. Durable context in `.cursor/rules/support-ticket.mdc` and `tool-specific/cursor-workflow/`; deep specs at repo root.
- **Scope:** Support Ticket Core only. No Stretch.

## Where AI carried weight

| Area | Outcome |
|------|---------|
| Requirements / planning | Drafted FRs/NFRs and plan; I locked 400-vs-404 and Core cuts |
| Design | Contract + model + design notes; iterated after pushbacks |
| Implementation | API scaffold, status module, routes, web UI in thin slices |
| Testing | 5×5 integration matrix importing production `statusTransitions.js` |
| Debugging | Fixed search debounce/Clear after I found it manually |
| Review | Ranked findings; I triaged severity and scope |
| Docs | README / setup when asked; assignment markdown only when named |

## Where AI stumbled (and I had to own it)

- **Three package installs without asking** (`express`/`mongoose`/`dotenv`, `mongodb-memory-server`, `zod`) despite an ask-before-packages rule — logged, not prevented.
- **Broken first transition test draft** (wrong paths, wrong module name) — replaced with HTTP integration tests.
- **Wrong first calls on design:** required `assignedTo` on create; frontend join instead of populate; Mongo text index for substring search — all overridden.
- **Review H1 framed too hot** — I asked for real security must-fixes; none; walked back to hygiene and still added max lengths.
- **Search/Clear bug** — not caught by tests; found by clicking the list page.

## How output was checked

Run locally + seed; `npm test` (28 passed); acceptance criteria (including restart against **local Mongo** — Compose documented, not used on this machine); reject bad drafts; triage review fixes only (`review-fixes.md`).

## Honest takeaway

AI was fast at scaffolding and at turning the status machine into an exhaustive test table. It was unreliable at process rules (package asks), at first-pass product/search design, and at not overstating review severity. The useful part of the exercise was the overrides and the logs of what I rejected — not a clean “AI built it” story.

Pointers: `reflection.md` (full narrative), `tool-workflow.md` (Part A Q&A), `ai-prompts/` (Accepted / Changed / Rejected / Why).
