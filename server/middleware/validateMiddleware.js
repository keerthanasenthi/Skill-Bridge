const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Evaluates express-validator checks and forwards formatted validation errors
 * to the centralized error handler.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return next(new ApiError(400, formatted[0].message, formatted));
  }
  next();
};

module.exports = { handleValidationErrors };
