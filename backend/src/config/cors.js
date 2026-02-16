"use strict";

const env = require("./env");

function isAllowedOrigin(origin, allowList) {
  // Non-browser calls (curl/postman/server-to-server) may not send Origin
  if (!origin) return true;
  return allowList.includes(origin);
}

const corsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin, env.CORS_ORIGINS)) return callback(null, true);

    const err = new Error(`CORS blocked for origin: ${origin}`);
    err.code = "CORS_ORIGIN_DENIED";
    return callback(err, false);
  },

  credentials: true,

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Request-Id",
    "X-Requested-With",
    "Accept",
    "Origin",
  ],

  exposedHeaders: ["X-Request-Id"],

  maxAge: 86400, // 24h preflight cache
};

module.exports = corsOptions;
