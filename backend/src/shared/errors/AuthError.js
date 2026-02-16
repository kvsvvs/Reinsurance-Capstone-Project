// src/shared/errors/AuthError.js
"use strict";

const AppError = require("./AppError");

class AuthError extends AppError {
  constructor({
    message = "Authentication required",
    details,
    cause,
    code,
  } = {}) {
    super({
      message,
      code: code || "UNAUTHORIZED",
      statusCode: 401,
      isOperational: true,
      details,
      cause,
    });
  }
}

module.exports = AuthError;
