# AI prompts — testing

Prompt history for testing decisions. Summaries, not verbatim transcripts.

---

## Status-transition integration coverage

### Prompt

How should I structure the transition tests so I know I’ve actually covered everything and not just picked a few cases?

### Response

- Treat the machine as a table, not ad-hoc examples.
- One allow-list map as source of truth (prefer importing the production module).
- Exhaustive 5 × 5 matrix over statuses (`Open`, `In Progress`, `Resolved`, `Closed`, `Cancelled`): allowed pair → success; otherwise (including same status and anything from Closed/Cancelled) → `400`, status unchanged.
- Use `it.each` / generated pairs so coverage is structural.
- Reach `from` either by walking allowed edges or by direct insert in a test helper.
- Keep malformed status (`400`) and unknown ticket id (`404`) as separate tests outside the matrix.
- Optional smoke paths through a full happy chain — not a substitute for the matrix.

### Accepted

- Full 5 × 5 matrix against the allow-list as the coverage guarantee.
- Allow-list (production module) as source of truth.
- Separate cases for malformed status and unknown ticket id.
- Record the approach under Testing in `acceptance-criteria.md`.

### Changed

- Captured the decision as concrete checkboxes in `acceptance-criteria.md` (allow-list, direct insert, all 25 pairs, separate malformed/`404`) rather than leaving it as chat-only advice.

### Rejected

- Walking allowed steps to reach `from` for every matrix case.
- Relying on a few hand-picked invalid examples instead of the full matrix.
- Implementing the tests in that same step (decision + acceptance criteria only).

### Why

- Matrix coverage is structural — I can’t accidentally omit same-status or terminal edges.
- Direct insert is enough for 25 pairs; walking every path would be slow and pointless.
- Smoke “happy chain” tests alone would not prove the reject set.
