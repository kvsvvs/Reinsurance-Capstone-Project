// src/presentation/middlewares/requirePermission.js
"use strict";

const ForbiddenError = require("../../../shared/errors/ForbiddenError");
const ValidationError = require("../../../shared/errors/ValidationError");

module.exports = function requirePermission(required = []) {
  if (!Array.isArray(required)) {
    throw new ValidationError({
      code: "INVALID_REQUIRED_PERMISSIONS",
      message: "required permissions must be an array",
    });
  }

  return function requirePermissionMiddleware(req, _res, next) {
    const user = req.user;

    if (!user?.id) {
      return next(
        new ForbiddenError({
          code: "FORBIDDEN",
          message: "Authentication required",
        }),
      );
    }

    const userPerms = new Set(
      Array.isArray(user.permissions) ? user.permissions : [],
    );
    const missing = required.filter((p) => !userPerms.has(p));

    if (missing.length) {
      return next(
        new ForbiddenError({
          code: "FORBIDDEN",
          message: "Insufficient permissions",
          details: { missing },
        }),
      );
    }

    return next();
  };
};
