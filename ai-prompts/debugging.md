# AI prompts — debugging

Prompt history for bugs found while running the app. Summaries, not verbatim transcripts. Headings match the assignment: Prompt, Response, Accepted, Changed, Rejected, Why.

---

## Ticket list search — debounce and Clear

### Prompt

Search box has a bug — Clear empties the input but the list doesn’t update until I press Enter, and typing doesn’t do anything either. Should debounce and update the URL as I type, and Clear should reset straight away.

### Response

Rewrote `TicketFilters.tsx` as a controlled client filter:

- Local `q` / `status` state synced from URL `searchParams`
- Typing updates the URL after a **300ms debounce** via `router.replace` (list refetch follows the URL)
- **Clear** cancels any pending debounce and resets to `/` immediately
- Status filter applies immediately; Enter flushes search without waiting for debounce
- Removed the redundant Filter submit button

Committed as `fix search - debounce and reset on clear`.

### Accepted

- Debounced URL-driven search while typing
- Clear resets input **and** list immediately
- Status still applies without debounce

### Changed

- First UI version required submitting / pressing Enter for search to affect the list; replaced with debounce + immediate Clear.

### Rejected

- Leaving search as “submit-only” form behavior
- Debouncing Clear (Clear must be instant)

### Why

- List page reads `q` / `status` from the URL on the server — filters only work if the URL updates
- Debounce avoids a request per keystroke; Clear should not wait for the timer

---

## Broken first draft of status-transition tests (implementation spillover)

### Prompt

(Caught during the state-machine + tests implementation step — see also `ai-prompts/implementation.md`.)

### Response

First draft (`ticketState.test.js`) was unit-only and broken: wrong require paths (`../../src/...` from `apps/api/tests/` → `apps/src`) and expected a `ticketState` module while production used `statusTransitions.js`. Replaced with HTTP integration tests against `PATCH /tickets/:id/status`, in-memory Mongo, and the production allow-list. `npm test` switched to `node --test tests/**/*.test.js` because `node --test tests/` failed on the local Node version.

### Accepted

- Integration matrix over the real status endpoint
- Production `canTransition` / `ALLOWED_TRANSITIONS` as source of truth

### Changed

- Discarded broken unit draft; wired thin status route so tests assert HTTP + persistence

### Rejected

- Shipping the broken paths / wrong module name
- Directory-only `node --test tests/` script that didn’t run files

### Why

- Integration proves rejects don’t mutate stored status; wrong paths meant the suite never ran correctly
