// src/shared/errors/ValidationError.js
"use strict";

const AppError = require("./AppError");

class ValidationError extends AppError {
  constructor({ message = "Validation failed", details, cause, code } = {}) {
    super({
      message,
      code: code || "VALIDATION_ERROR",
      statusCode: 400,
      isOperational: true,
      details,
      cause,
    });
  }
}

module.exports = ValidationError;
