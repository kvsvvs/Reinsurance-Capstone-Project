// src/presentation/middlewares/errorHandler.js
"use strict";

const logger = require("../../../infrastructure/logging/logger");
const AppError = require("../../../shared/errors/AppError");


module.exports = function errorHandler(err, req, res, _next) {
  const isAppError = err instanceof AppError;

  const statusCode = isAppError ? err.statusCode : 500;

  const payload = {
    success: false,
    error: {
      code: isAppError ? err.code : "INTERNAL_SERVER_ERROR",
      message: isAppError ? err.message : "Something went wrong",
      ...(isAppError && err.details ? { details: err.details } : {}),
    },
  };

  // Logging: include request context + safe details
  const logMeta = {
    requestId: req.id || req.headers["x-request-id"] || null,
    method: req.method,
    path: req.originalUrl,
    ip: req.ip,
    userId: req.user?.id || null,
    statusCode,
    errorCode: payload.error.code,
  };

  if (statusCode >= 500) {
    logger.error({ ...logMeta, err }, "Unhandled error");
  } else {
    logger.warn(
      { ...logMeta, err: { message: err.message, code: payload.error.code } },
      "Handled error",
    );
  }

  const env = process.env.NODE_ENV || "development";
  if (env !== "production" && !isAppError) {
    payload.error.debug = {
      message: err.message,
      stack: err.stack,
    };
  }

  res.status(statusCode).json(payload);
};
