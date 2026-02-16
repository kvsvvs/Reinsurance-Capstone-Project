// src/infrastructure/logging/logger.js
"use strict";

const pino = require("pino");
const env = require("../../config/env");

const REDACT_PATHS = [
  "req.headers.authorization",
  "req.headers.cookie",
  "req.body.password",
  "req.body.passwordHash",
  "req.body.refreshToken",
  "req.body.accessToken",
  "req.body.token",
  'res.headers["set-cookie"]',
];

const isPretty =
  env.NODE_ENV === "development" &&
  process.stdout.isTTY &&
  // allow disabling pretty in dev by setting LOG_PRETTY=false
  String(process.env.LOG_PRETTY ?? "true").toLowerCase() === "true";

const transport = isPretty
  ? {
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "yyyy-mm-dd HH:MM:ss.l",
        singleLine: false,
        ignore: "pid,hostname",
      },
    }
  : undefined;

const logger = pino({
  level: env.LOG_LEVEL || "info",
  redact: {
    paths: REDACT_PATHS,
    censor: "[REDACTED]",
  },
  base: {
    service: "insurance-reinsurance-backend",
    env: env.NODE_ENV,
  },
  transport,
});

module.exports = logger;
