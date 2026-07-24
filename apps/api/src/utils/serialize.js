function embedUser(user) {
  if (!user) {
    return null;
  }
  const id = user.id || (user._id ? user._id.toString() : null);
  return { id, name: user.name };
}

function serializeUser(user) {
  const json = user.toJSON();
  return {
    id: json.id,
    name: json.name,
    email: json.email,
    role: json.role,
  };
}

function serializeTicket(ticket) {
  const json = ticket.toJSON();
  return {
    id: json.id,
    title: json.title,
    description: json.description,
    priority: json.priority,
    status: json.status,
    assignedTo: embedUser(ticket.assignedTo),
    createdBy: embedUser(ticket.createdBy),
    createdAt: json.createdAt,
    updatedAt: json.updatedAt,
  };
}

function serializeComment(comment) {
  const json = comment.toJSON();
  const ticketId =
    comment.ticketId && comment.ticketId._id
      ? comment.ticketId._id.toString()
      : (comment.ticketId?.toString?.() || json.ticketId);

  return {
    id: json.id,
    ticketId,
    message: json.message,
    createdBy: embedUser(comment.createdBy),
    createdAt: json.createdAt,
  };
}

function serializeTicketDetail(ticket, comments) {
  return {
    ...serializeTicket(ticket),
    comments: comments.map(serializeComment),
  };
}

module.exports = {
  embedUser,
  serializeUser,
  serializeTicket,
  serializeComment,
  serializeTicketDetail,
};
