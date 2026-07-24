const express = require('express');
const {
  listTickets,
  createTicket,
  getTicketDetail,
  updateTicketFields,
  transitionTicketStatus,
  addComment,
} = require('../services/tickets');
const { validate, asyncHandler } = require('../middleware/validate');
const {
  ticketIdParamsSchema,
  listTicketsQuerySchema,
  createTicketBodySchema,
  updateTicketBodySchema,
  updateStatusBodySchema,
  createCommentBodySchema,
} = require('../validation/ticketSchemas');

const router = express.Router();

router.get(
  '/',
  validate({ query: listTicketsQuerySchema }),
  asyncHandler(async (req, res) => {
    const tickets = await listTickets(req.query);
    res.status(200).json(tickets);
  })
);

router.post(
  '/',
  validate({ body: createTicketBodySchema }),
  asyncHandler(async (req, res) => {
    const ticket = await createTicket(req.body);
    res.status(201).json(ticket);
  })
);

router.get(
  '/:id',
  validate({ params: ticketIdParamsSchema }),
  asyncHandler(async (req, res) => {
    const ticket = await getTicketDetail(req.params.id);
    res.status(200).json(ticket);
  })
);

router.patch(
  '/:id',
  validate({ params: ticketIdParamsSchema, body: updateTicketBodySchema }),
  asyncHandler(async (req, res) => {
    const ticket = await updateTicketFields(req.params.id, req.body);
    res.status(200).json(ticket);
  })
);

router.patch(
  '/:id/status',
  validate({ params: ticketIdParamsSchema, body: updateStatusBodySchema }),
  asyncHandler(async (req, res) => {
    const ticket = await transitionTicketStatus(req.params.id, req.body.status);
    res.status(200).json(ticket);
  })
);

router.post(
  '/:id/comments',
  validate({ params: ticketIdParamsSchema, body: createCommentBodySchema }),
  asyncHandler(async (req, res) => {
    const comment = await addComment(req.params.id, req.body);
    res.status(201).json(comment);
  })
);

module.exports = router;
