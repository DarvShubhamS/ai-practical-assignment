const express = require('express');
const ticketsRouter = require('./routes/tickets');
const usersRouter = require('./routes/users');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/users', usersRouter);
app.use('/tickets', ticketsRouter);

app.use(errorHandler);

module.exports = app;
