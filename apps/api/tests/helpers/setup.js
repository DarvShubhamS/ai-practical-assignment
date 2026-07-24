const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const app = require('../../src/app');
const { connectDb } = require('../../src/config/db');
const { User, Ticket } = require('../../src/models');

let mongod;
let server;
let baseUrl;
let seedUser;

async function startTestApp() {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri('support-tickets-test');
  await connectDb();

  seedUser = await User.create({
    name: 'Test Agent',
    email: 'test.agent@example.com',
    role: 'agent',
  });

  server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;

  return { baseUrl, seedUser };
}

async function stopTestApp() {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
}

/** Insert a ticket already in `status` — does not walk the state machine. */
async function insertTicketInStatus(status, overrides = {}) {
  return Ticket.create({
    title: overrides.title || `Matrix ticket ${status} ${Date.now()}-${Math.random()}`,
    description: overrides.description || 'Inserted for status transition test',
    priority: overrides.priority || 'Medium',
    status,
    createdBy: overrides.createdBy || seedUser._id,
    assignedTo: overrides.assignedTo ?? null,
  });
}

async function patchTicketStatus(ticketId, status) {
  const res = await fetch(`${baseUrl}/tickets/${ticketId}/status`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(status === undefined ? {} : { status }),
  });
  const body = await res.json();
  return { statusCode: res.status, body };
}

module.exports = {
  startTestApp,
  stopTestApp,
  insertTicketInStatus,
  patchTicketStatus,
  getBaseUrl: () => baseUrl,
  getSeedUser: () => seedUser,
  Ticket,
};
