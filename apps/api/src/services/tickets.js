const mongoose = require('mongoose');
const { Ticket } = require('../models');
const { STATUSES } = require('../domain/enums');
const { canTransition } = require('../domain/statusTransitions');
const { serializeTicket } = require('../utils/serialize');

const USER_POPULATE = [
  { path: 'createdBy', select: 'name' },
  { path: 'assignedTo', select: 'name' },
];

async function findTicketById(id) {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }
  return Ticket.findById(id);
}

/**
 * Apply a status transition. Returns a result object for the route layer.
 * @returns {{ ok: true, ticket } | { ok: false, status: number, code: string, message: string, details: * }}
 */
async function transitionTicketStatus(ticketId, nextStatus) {
  if (nextStatus == null || nextStatus === '' || !STATUSES.includes(nextStatus)) {
    return {
      ok: false,
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'status must be one of: Open, In Progress, Resolved, Closed, Cancelled',
      details: { status: nextStatus ?? null },
    };
  }

  const ticket = await findTicketById(ticketId);
  if (!ticket) {
    return {
      ok: false,
      status: 404,
      code: 'NOT_FOUND',
      message: 'Ticket not found',
      details: null,
    };
  }

  if (!canTransition(ticket.status, nextStatus)) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_TRANSITION',
      message: `Cannot transition from ${ticket.status} to ${nextStatus}`,
      details: { from: ticket.status, to: nextStatus },
    };
  }

  ticket.status = nextStatus;
  await ticket.save();
  await ticket.populate(USER_POPULATE);

  return { ok: true, ticket: serializeTicket(ticket) };
}

module.exports = {
  findTicketById,
  transitionTicketStatus,
};
