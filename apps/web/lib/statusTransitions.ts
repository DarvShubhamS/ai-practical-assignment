import type { Status } from "./types";

/**
 * Mirrors apps/api/src/domain/statusTransitions.js for UI next-step buttons.
 * Keep in sync with ALLOWED_TRANSITIONS there — API is the source of truth;
 * this copy only drives which buttons the UI shows.
 */
export const ALLOWED_TRANSITIONS: Readonly<Record<Status, readonly Status[]>> =
  Object.freeze({
    Open: Object.freeze(["In Progress", "Cancelled"] as const),
    "In Progress": Object.freeze(["Resolved", "Cancelled"] as const),
    Resolved: Object.freeze(["Closed"] as const),
    Closed: Object.freeze([] as const),
    Cancelled: Object.freeze([] as const),
  });

export function nextStatuses(from: Status): readonly Status[] {
  return ALLOWED_TRANSITIONS[from] ?? [];
}
