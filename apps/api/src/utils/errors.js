function errorBody(code, message, details = null) {
  return { error: { code, message, details } };
}

function sendError(res, status, code, message, details = null) {
  return res.status(status).json(errorBody(code, message, details));
}

class AppError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function validationError(message, details = null) {
  return new AppError(400, 'VALIDATION_ERROR', message, details);
}

function notFoundError(message = 'Ticket not found') {
  return new AppError(404, 'NOT_FOUND', message, null);
}

function invalidTransitionError(from, to) {
  return new AppError(
    400,
    'INVALID_TRANSITION',
    `Cannot transition from ${from} to ${to}`,
    { from, to }
  );
}

module.exports = {
  AppError,
  errorBody,
  sendError,
  validationError,
  notFoundError,
  invalidTransitionError,
};
