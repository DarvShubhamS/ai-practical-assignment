# Test strategy

## Goal

Prove the status state machine is correct end-to-end: every allowed transition succeeds and persists; every illegal pair (including same-status and terminal sources) is rejected with HTTP **400** and leaves status unchanged. That is the only **mandatory** automated suite for Core.

Broader create/list/comment/search validation is covered manually (and via live curls where noted). Expanding that into automated tests is a follow-up, not a Core blocker — see `test-results.md` and `review-fixes.md` (M5).

## Source of truth

- Production module: `apps/api/src/domain/statusTransitions.js` (`ALLOWED_TRANSITIONS`, `canTransition`)
- Tests **import** that module — they do not maintain a second allow-list
- Web UI may mirror the map for buttons; API remains authoritative

## Approach: 5 × 5 matrix

Statuses under test: `Open`, `In Progress`, `Resolved`, `Closed`, `Cancelled`.

For every `(from, to)` pair:

1. Insert a ticket **already in** `from` via test helper (direct DB insert — do **not** walk allowed edges to reach `from`)
2. `PATCH /tickets/:id/status` with `{ status: to }`
3. If `canTransition(from, to)`:
   - Expect **200**, body `status === to`, DB status `to`
4. Else:
   - Expect **400**, body `{ error: { code, message, details } }` with `INVALID_TRANSITION`
   - DB status still `from`

## Extra cases (outside the matrix)

| Case | Expect |
|------|--------|
| Malformed status string (not in enum) | `400` `VALIDATION_ERROR` |
| Unknown ticket id in URL | `404` `NOT_FOUND` |

## Harness

- Location: `apps/api/tests/statusTransitions.test.js` + `tests/helpers/setup.js`
- Runner: `node --test tests/**/*.test.js` (`npm test` in `apps/api`)
- DB: `mongodb-memory-server` (no Compose required for tests)
- App: real Express `app` listening on an ephemeral port; HTTP via `fetch`

## What we deliberately skip (Core)

- Frontend / Playwright / component tests — UI verified manually
- Isolated unit tests of every Zod schema / serializer
- Full CRUD validation matrix under `npm test` (manual + acceptance checklist)

## How to run

```bash
cd apps/api
npm test
```

Latest captured output: `test-results.md` (28 passed, 0 failed).

## Manual / acceptance coverage

Root `acceptance-criteria.md` Validation and Error Handling items (missing title, unknown user, empty comment, UI error banners, etc.) are checked against the running API/UI. After review hygiene, also: create with extra `status` field → `400` (`.strict()`).
