const express = require('express');
const ticketsRouter = require('./routes/tickets');
const { sendError } = require('./utils/errors');

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/tickets', ticketsRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  return sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
});

module.exports = app;
