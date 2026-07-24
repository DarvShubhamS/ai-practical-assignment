const { ZodError } = require('zod');
const { AppError, sendError } = require('../utils/errors');

function formatZodDetails(err) {
  return err.issues.map((issue) => ({
    path: issue.path.join('.') || '(root)',
    message: issue.message,
  }));
}

function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return sendError(res, err.status, err.code, err.message, err.details);
  }

  if (err instanceof ZodError) {
    return sendError(
      res,
      400,
      'VALIDATION_ERROR',
      'Validation failed',
      formatZodDetails(err)
    );
  }

  console.error(err);
  return sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
}

module.exports = { errorHandler, formatZodDetails };
