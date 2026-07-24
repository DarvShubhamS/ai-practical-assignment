# Test Results

## Command

From `apps/api`:

```bash
npm test
```

Uses Node’s built-in test runner (`node --test tests/**/*.test.js`) against an in-memory MongoDB (`mongodb-memory-server`). Compose / local Mongo is not required for tests.

## Output

```text
> support-ticket-api@1.0.0 test
> node --test tests/**/*.test.js

▶ status transition integration (5×5)
  ✔ production allow-list is the source of truth for canTransition (0.457333ms)
  ✔ Open → Open (rejected) (32.995875ms)
  ✔ Open → In Progress (allowed) (13.023833ms)
  ✔ Open → Resolved (rejected) (5.040541ms)
  ✔ Open → Closed (rejected) (5.841542ms)
  ✔ Open → Cancelled (allowed) (7.044584ms)
  ✔ In Progress → Open (rejected) (2.900083ms)
  ✔ In Progress → In Progress (rejected) (2.637541ms)
  ✔ In Progress → Resolved (allowed) (5.552875ms)
  ✔ In Progress → Closed (rejected) (4.663417ms)
  ✔ In Progress → Cancelled (allowed) (5.203875ms)
  ✔ Resolved → Open (rejected) (3.703625ms)
  ✔ Resolved → In Progress (rejected) (3.521792ms)
  ✔ Resolved → Resolved (rejected) (3.877083ms)
  ✔ Resolved → Closed (allowed) (5.013333ms)
  ✔ Resolved → Cancelled (rejected) (3.91425ms)
  ✔ Closed → Open (rejected) (3.531417ms)
  ✔ Closed → In Progress (rejected) (4.107125ms)
  ✔ Closed → Resolved (rejected) (3.529708ms)
  ✔ Closed → Closed (rejected) (3.801917ms)
  ✔ Closed → Cancelled (rejected) (5.701667ms)
  ✔ Cancelled → Open (rejected) (3.783667ms)
  ✔ Cancelled → In Progress (rejected) (3.257791ms)
  ✔ Cancelled → Resolved (rejected) (1.997958ms)
  ✔ Cancelled → Closed (rejected) (3.699583ms)
  ✔ Cancelled → Cancelled (rejected) (3.007167ms)
  ✔ malformed status string → 400 VALIDATION_ERROR (3.36175ms)
  ✔ unknown ticket id in URL → 404 NOT_FOUND (2.458292ms)
✔ status transition integration (5×5) (972.737875ms)
ℹ tests 28
ℹ suites 1
ℹ pass 28
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1303.77275
```

**Result:** 28 passed, 0 failed.

## What is covered

- Production `ALLOWED_TRANSITIONS` / `canTransition` as the source of truth
- Full 5×5 status matrix via HTTP `PATCH /tickets/:id/status` (allowed → `200` + persisted `to`; rejected → `400` + status unchanged)
- Malformed status string → `400 VALIDATION_ERROR`
- Unknown ticket id in URL → `404 NOT_FOUND`

## What is not covered

Core only asks for integration tests that valid status transitions succeed and invalid ones are rejected with `400`. That is all that is automated here.

Intentionally **not** included:

- **No frontend / web tests** — Next.js UI is verified manually against the running API
- **No unit tests** — no isolated tests of Zod schemas, serializers, or pure helpers beyond what the status integration suite exercises
- **No broader API integration suite** — create/list/update/comment/search validation paths are checked manually (and via live API curls where noted in acceptance criteria), not under `npm test`
