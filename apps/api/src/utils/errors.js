function errorBody(code, message, details = null) {
  return { error: { code, message, details } };
}

function sendError(res, status, code, message, details = null) {
  return res.status(status).json(errorBody(code, message, details));
}

module.exports = { errorBody, sendError };
