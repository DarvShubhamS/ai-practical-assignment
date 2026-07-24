const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const { STATUSES } = require('../src/domain/enums');
const {
  ALLOWED_TRANSITIONS,
  canTransition,
} = require('../src/domain/statusTransitions');
const {
  startTestApp,
  stopTestApp,
  insertTicketInStatus,
  patchTicketStatus,
  Ticket,
} = require('./helpers/setup');

function assertErrorShape(body) {
  assert.equal(typeof body, 'object');
  assert.equal(typeof body.error, 'object');
  assert.equal(typeof body.error.code, 'string');
  assert.equal(typeof body.error.message, 'string');
  assert.ok('details' in body.error);
}

describe('status transition integration (5×5)', () => {
  before(async () => {
    await startTestApp();
  });

  after(async () => {
    await stopTestApp();
  });

  test('production allow-list is the source of truth for canTransition', () => {
    for (const from of STATUSES) {
      for (const to of STATUSES) {
        assert.equal(
          canTransition(from, to),
          (ALLOWED_TRANSITIONS[from] || []).includes(to)
        );
      }
    }
  });

  assert.equal(STATUSES.length, 5, 'expected five statuses for the matrix');

  for (const from of STATUSES) {
    for (const to of STATUSES) {
      const allowed = canTransition(from, to);

      test(`${from} → ${to} (${allowed ? 'allowed' : 'rejected'})`, async () => {
        const ticket = await insertTicketInStatus(from);
        const { statusCode, body } = await patchTicketStatus(ticket.id, to);

        if (allowed) {
          assert.equal(statusCode, 200);
          assert.equal(body.status, to);

          const persisted = await Ticket.findById(ticket._id);
          assert.equal(persisted.status, to);
        } else {
          assert.equal(statusCode, 400);
          assertErrorShape(body);
          assert.equal(body.error.code, 'INVALID_TRANSITION');

          const persisted = await Ticket.findById(ticket._id);
          assert.equal(persisted.status, from);
        }
      });
    }
  }

  test('malformed status string → 400 VALIDATION_ERROR', async () => {
    const ticket = await insertTicketInStatus('Open');
    const { statusCode, body } = await patchTicketStatus(ticket.id, 'NotAStatus');

    assert.equal(statusCode, 400);
    assertErrorShape(body);
    assert.equal(body.error.code, 'VALIDATION_ERROR');

    const persisted = await Ticket.findById(ticket._id);
    assert.equal(persisted.status, 'Open');
  });

  test('unknown ticket id in URL → 404 NOT_FOUND', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();
    const { statusCode, body } = await patchTicketStatus(missingId, 'In Progress');

    assert.equal(statusCode, 404);
    assertErrorShape(body);
    assert.equal(body.error.code, 'NOT_FOUND');
  });
});
