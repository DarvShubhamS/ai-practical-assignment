const { STATUSES } = require('./enums');

/**
 * Allowed status edges. Closed and Cancelled are terminal (empty lists).
 * Same-status and any other pair are rejected by canTransition.
 */
const ALLOWED_TRANSITIONS = Object.freeze({
  Open: Object.freeze(['In Progress', 'Cancelled']),
  'In Progress': Object.freeze(['Resolved', 'Cancelled']),
  Resolved: Object.freeze(['Closed']),
  Closed: Object.freeze([]),
  Cancelled: Object.freeze([]),
});

/**
 * @param {string} from
 * @param {string} to
 * @returns {boolean}
 */
function canTransition(from, to) {
  const allowed = ALLOWED_TRANSITIONS[from];
  if (!allowed) {
    return false;
  }
  return allowed.includes(to);
}

module.exports = {
  STATUSES,
  ALLOWED_TRANSITIONS,
  canTransition,
};
