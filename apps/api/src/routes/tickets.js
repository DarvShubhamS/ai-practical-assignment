const express = require('express');
const { transitionTicketStatus } = require('../services/tickets');
const { sendError } = require('../utils/errors');

const router = express.Router();

router.patch('/:id/status', async (req, res, next) => {
  try {
    const result = await transitionTicketStatus(req.params.id, req.body?.status);

    if (!result.ok) {
      return sendError(
        res,
        result.status,
        result.code,
        result.message,
        result.details
      );
    }

    return res.status(200).json(result.ticket);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
