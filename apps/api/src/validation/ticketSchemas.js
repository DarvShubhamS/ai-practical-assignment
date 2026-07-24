const { z } = require('zod');
const { PRIORITIES, STATUSES } = require('../domain/enums');

const TITLE_MAX = 200;
const DESCRIPTION_MAX = 5000;
const MESSAGE_MAX = 5000;

const objectIdString = z
  .string({ required_error: 'Required' })
  .trim()
  .min(1, 'Required')
  .regex(/^[a-fA-F0-9]{24}$/, 'Must be a valid id');

const ticketIdParamsSchema = z.object({
  id: z.string().trim().min(1, 'Ticket id is required'),
});

const listTicketsQuerySchema = z.object({
  q: z.string().optional(),
  status: z.enum(STATUSES, {
    errorMap: () => ({ message: 'status must be a valid ticket status' }),
  }).optional(),
});

const createTicketBodySchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'title is required')
      .max(TITLE_MAX, `title must be at most ${TITLE_MAX} characters`),
    description: z
      .string()
      .trim()
      .min(1, 'description is required')
      .max(DESCRIPTION_MAX, `description must be at most ${DESCRIPTION_MAX} characters`),
    priority: z.enum(PRIORITIES, {
      errorMap: () => ({ message: 'priority must be Low, Medium, or High' }),
    }),
    createdBy: objectIdString,
    assignedTo: objectIdString.nullable().optional(),
  })
  .strict();

const updateTicketBodySchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'title cannot be empty')
      .max(TITLE_MAX, `title must be at most ${TITLE_MAX} characters`)
      .optional(),
    description: z
      .string()
      .trim()
      .min(1, 'description cannot be empty')
      .max(DESCRIPTION_MAX, `description must be at most ${DESCRIPTION_MAX} characters`)
      .optional(),
    priority: z
      .enum(PRIORITIES, {
        errorMap: () => ({ message: 'priority must be Low, Medium, or High' }),
      })
      .optional(),
    assignedTo: objectIdString.nullable().optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.priority !== undefined ||
      data.assignedTo !== undefined,
    { message: 'At least one of title, description, priority, or assignedTo is required' }
  );

const updateStatusBodySchema = z.object({
  status: z.enum(STATUSES, {
    errorMap: () => ({
      message: 'status must be one of: Open, In Progress, Resolved, Closed, Cancelled',
    }),
  }),
});

const createCommentBodySchema = z
  .object({
    message: z
      .string()
      .trim()
      .min(1, 'message is required')
      .max(MESSAGE_MAX, `message must be at most ${MESSAGE_MAX} characters`),
    createdBy: objectIdString,
  })
  .strict();

module.exports = {
  objectIdString,
  ticketIdParamsSchema,
  listTicketsQuerySchema,
  createTicketBodySchema,
  updateTicketBodySchema,
  updateStatusBodySchema,
  createCommentBodySchema,
};
