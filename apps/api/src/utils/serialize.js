function embedUser(user) {
  if (!user) {
    return null;
  }
  const id = user.id || (user._id ? user._id.toString() : null);
  return { id, name: user.name };
}

function serializeTicket(ticket) {
  const json = ticket.toJSON();
  return {
    ...json,
    createdBy: embedUser(ticket.createdBy),
    assignedTo: embedUser(ticket.assignedTo),
  };
}

module.exports = { embedUser, serializeTicket };
