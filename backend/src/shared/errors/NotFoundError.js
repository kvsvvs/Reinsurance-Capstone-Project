// src/shared/errors/NotFoundError.js
"use strict";

const AppError = require("./AppError");

class NotFoundError extends AppError {
  constructor({ message = "Resource not found", details, cause, code } = {}) {
    super({
      message,
      code: code || "NOT_FOUND",
      statusCode: 404,
      isOperational: true,
      details,
      cause,
    });
  }
}

module.exports = NotFoundError;
