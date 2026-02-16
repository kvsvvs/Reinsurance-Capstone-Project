// src/shared/errors/ConflictError.js
"use strict";

const AppError = require("./AppError");

class ConflictError extends AppError {
  constructor({ message = "Conflict", details, cause, code } = {}) {
    super({
      message,
      code: code || "CONFLICT",
      statusCode: 409,
      isOperational: true,
      details,
      cause,
    });
  }
}

module.exports = ConflictError;
