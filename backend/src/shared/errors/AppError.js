// src/shared/errors/AppError.js
"use strict";

class AppError extends Error {
  constructor({
    message,
    code,
    statusCode,
    isOperational = true,
    details,
    cause,
  } = {}) {
    super(message || "An unexpected error occurred");

    this.name = this.constructor.name;
    this.code = code || "INTERNAL_ERROR";
    this.statusCode = Number.isInteger(statusCode) ? statusCode : 500;
    this.isOperational = Boolean(isOperational);

    if (details && typeof details === "object") {
      this.details = details;
    }

    if (cause instanceof Error) {
      this.cause = cause;
    }

    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      code: this.code,
      message: this.message,
      ...(this.details ? { details: this.details } : {}),
    };
  }
}

module.exports = AppError;
