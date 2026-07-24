const mongoose = require('mongoose');
const { Ticket, Comment } = require('../models');
const { canTransition } = require('../domain/statusTransitions');
const { assertUserExists } = require('./usersLookup');
const { escapeRegex } = require('../utils/escapeRegex');
const {
  serializeTicket,
  serializeTicketDetail,
  serializeComment,
} = require('../utils/serialize');
const {
  notFoundError,
  invalidTransitionError,
} = require('../utils/errors');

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

async function requireTicket(id) {
  const ticket = await findTicketById(id);
  if (!ticket) {
    throw notFoundError();
  }
  return ticket;
}

async function listTickets({ q, status } = {}) {
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (q && q.trim() !== '') {
    const re = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ title: re }, { description: re }];
  }

  const tickets = await Ticket.find(filter)
    .sort({ createdAt: -1 })
    .populate(USER_POPULATE);

  return tickets.map(serializeTicket);
}

async function createTicket({ title, description, priority, createdBy, assignedTo }) {
  await assertUserExists(createdBy, 'createdBy');
  if (assignedTo != null) {
    await assertUserExists(assignedTo, 'assignedTo');
  }

  const ticket = await Ticket.create({
    title,
    description,
    priority,
    status: 'Open',
    createdBy,
    assignedTo: assignedTo ?? null,
  });

  await ticket.populate(USER_POPULATE);
  return serializeTicket(ticket);
}

async function getTicketDetail(ticketId) {
  const ticket = await requireTicket(ticketId);
  await ticket.populate(USER_POPULATE);

  const comments = await Comment.find({ ticketId: ticket._id })
    .sort({ createdAt: 1 })
    .populate({ path: 'createdBy', select: 'name' });

  return serializeTicketDetail(ticket, comments);
}

async function updateTicketFields(ticketId, updates) {
  const ticket = await requireTicket(ticketId);

  if (Object.prototype.hasOwnProperty.call(updates, 'assignedTo')) {
    if (updates.assignedTo != null) {
      await assertUserExists(updates.assignedTo, 'assignedTo');
    }
    ticket.assignedTo = updates.assignedTo;
  }

  if (updates.title !== undefined) {
    ticket.title = updates.title;
  }
  if (updates.description !== undefined) {
    ticket.description = updates.description;
  }
  if (updates.priority !== undefined) {
    ticket.priority = updates.priority;
  }

  await ticket.save();
  await ticket.populate(USER_POPULATE);
  return serializeTicket(ticket);
}

async function transitionTicketStatus(ticketId, nextStatus) {
  const ticket = await requireTicket(ticketId);

  if (!canTransition(ticket.status, nextStatus)) {
    throw invalidTransitionError(ticket.status, nextStatus);
  }

  ticket.status = nextStatus;
  await ticket.save();
  await ticket.populate(USER_POPULATE);
  return serializeTicket(ticket);
}

async function addComment(ticketId, { message, createdBy }) {
  await requireTicket(ticketId);
  await assertUserExists(createdBy, 'createdBy');

  const comment = await Comment.create({
    ticketId,
    message,
    createdBy,
  });

  await comment.populate({ path: 'createdBy', select: 'name' });
  return serializeComment(comment);
}

module.exports = {
  findTicketById,
  listTickets,
  createTicket,
  getTicketDetail,
  updateTicketFields,
  transitionTicketStatus,
  addComment,
};
