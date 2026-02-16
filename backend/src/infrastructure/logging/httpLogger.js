// src/infrastructure/logging/httpLogger.js
"use strict";

const onFinished = require("on-finished");
const env = require("../../config/env");
const logger = require("./logger");

/**
 * HTTP access logger middleware.
 * - Correlates logs with requestId from requestContext middleware.
 * - Logs duration, status, method, path, user identity (if present).
 * - Avoids logging noisy health checks in production by default.
 *
 * Install:
 *   npm i on-finished
 */

function shouldSkip(req) {
  // Skip very noisy endpoints if desired
  if (req.path === "/health") return true;
  return false;
}

function getClientIp(req) {
  // trust proxy is set in app.js; req.ip should be correct
  return req.ip;
}

function buildReqLog(req) {
  return {
    requestId: req.requestId,
    method: req.method,
    path: req.originalUrl || req.url,
    ip: getClientIp(req),
    userId: req.user?.id || req.user?._id || null,
    role: req.user?.role || null,
    userAgent: req.headers["user-agent"] || null,
  };
}

function buildResLog(res) {
  return {
    statusCode: res.statusCode,
  };
}

function httpLogger(req, res, next) {
  if (!env.LOG_HTTP || shouldSkip(req)) return next();

  const start = process.hrtime.bigint();

  onFinished(res, () => {
    const end = process.hrtime.bigint();
    const durationMs = Number(end - start) / 1_000_000;

    const level =
      res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info";

    const logPayload = {
      ...buildReqLog(req),
      ...buildResLog(res),
      durationMs: Math.round(durationMs * 100) / 100,
    };

    // Attach a very small response size hint (if provided by downstream)
    const length = res.getHeader("content-length");
    if (length) logPayload.contentLength = Number(length) || length;

    logger[level](logPayload, "HTTP request completed");
  });

  next();
}

module.exports = httpLogger;
