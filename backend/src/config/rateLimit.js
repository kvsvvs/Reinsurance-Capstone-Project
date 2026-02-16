"use strict";

const rateLimit = require("express-rate-limit");
const { ipKeyGenerator } = require("express-rate-limit");
const env = require("./env");

const rateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,

  message: (req, res) => ({
    success: false,
    message: "Too many requests. Please slow down.",
    data: {
      code: "RATE_LIMITED",
      retryAfterSeconds: Number(res.getHeader("Retry-After")) || null,
    },
    requestId: req.requestId,
  }),

  // ✅ IPv6-safe (prevents bypass)
  keyGenerator: (req, res) => ipKeyGenerator(req, res),
});

module.exports = rateLimiter;
