// src/presentation/middlewares/validateRequest.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

module.exports = function validateRequest(validatorFn) {
  if (typeof validatorFn !== "function") {
    throw new ValidationError({
      code: "INVALID_VALIDATOR",
      message: "validatorFn must be a function",
    });
  }

  return function validateRequestMiddleware(req, _res, next) {
    try {
      validatorFn(req);
      return next();
    } catch (err) {
      return next(err);
    }
  };
};
