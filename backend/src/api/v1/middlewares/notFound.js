// src/presentation/middlewares/notFound.js
"use strict";

const NotFoundError = require("../../../shared/errors/NotFoundError");

module.exports = function notFound(req, _res, next) {
  next(
    new NotFoundError({
      code: "ROUTE_NOT_FOUND",
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    }),
  );
};
