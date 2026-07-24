# Debugging notes

Bugs hit while building/running Core, how they showed up, and what fixed them. Prompt-style log: `ai-prompts/debugging.md`.

## 1. Ticket list search didn’t update the list

**Symptom**

- Typing in Search did nothing until Enter
- Clear emptied the input but the ticket list stayed filtered until Enter

**Cause**

List page (`app/page.tsx`) loads tickets from URL `q` / `status`. The first `TicketFilters` implementation updated local input state without reliably driving `router` URL updates on type/Clear (submit-oriented behavior).

**Fix**

`apps/web/components/TicketFilters.tsx`:

- Controlled inputs synced from `useSearchParams`
- Typing → `router.replace` after **300ms** debounce
- Clear cancels debounce and resets to `/` immediately
- Status applies immediately; Enter flushes search without waiting

**Commit / note:** `fix search - debounce and reset on clear`

## 2. First status-transition test draft never ran correctly

**Symptom**

Early test file failed / didn’t exercise the real API (wrong module path and name).

**Cause**

- Require paths from `apps/api/tests/` used `../../src/...` → resolved to `apps/src` (missing)
- Expected a `ticketState` module; production module is `statusTransitions.js`
- `node --test tests/` (directory) didn’t pick up files on the local Node version

**Fix**

- Replaced with HTTP integration suite: `tests/statusTransitions.test.js` + in-memory Mongo helper
- Assert against live `PATCH /tickets/:id/status` and production `canTransition`
- `npm test` → `node --test tests/**/*.test.js`

**Outcome:** 28 tests, full 5×5 matrix + malformed status + unknown id (see `test-results.md`)

## 3. Process / environment nits (not product bugs)

| Issue | Mitigation |
|-------|------------|
| Ask-before-packages slipped (express/mongoose/dotenv, mongodb-memory-server, zod) | Logged in `ai-prompts/implementation.md`; rule remains for future work |
| MongoMemoryServer can fail under restricted sandboxes (exit code 48) | Run `npm test` on the host with normal permissions |
| API `--watch` after schema edits | Confirm restarted process before curling new validation behavior |

## Follow-ups (not bugs)

- Review follow-ups (broader validation tests, `embedUser` guard, transition drift test) — see `review-fixes.md`
- Restart persistence: confirmed manually against **local Mongo** (API restart; tickets/comments still present). Compose is documented but wasn’t used on this machine (no Docker). Ticked in acceptance criteria
