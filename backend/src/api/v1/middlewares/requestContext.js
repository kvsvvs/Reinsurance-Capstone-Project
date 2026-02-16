// src/presentation/middlewares/requestContext.js
"use strict";

const { v4: uuidv4 } = require("uuid");

module.exports = function requestContext(req, res, next) {
  const headerId = req.headers["x-request-id"];
  const requestId =
    typeof headerId === "string" && headerId.trim()
      ? headerId.trim()
      : uuidv4();

  req.id = requestId;
  req.context = {
    requestId,
    ipAddress: req.ip || null,
    userAgent: req.headers["user-agent"] || null,
  };

  res.setHeader("x-request-id", requestId);
  next();
};
