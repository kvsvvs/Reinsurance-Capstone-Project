// src/shared/errors/ForbiddenError.js
"use strict";

const AppError = require("./AppError");

class ForbiddenError extends AppError {
  constructor({ message = "Access denied", details, cause, code } = {}) {
    super({
      message,
      code: code || "FORBIDDEN",
      statusCode: 403,
      isOperational: true,
      details,
      cause,
    });
  }
}

module.exports = ForbiddenError;
