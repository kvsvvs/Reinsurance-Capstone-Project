// src/presentation/validators/reinsurers.schemas.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");
const {
  REINSURER_RATING,
  REINSURER_STATUS,
} = require("../../../config/constants");

function assertString(v, field, { min = 1, max = 255 } = {}) {
  if (typeof v !== "string")
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be a string`,
      details: { field },
    });
  const s = v.trim();
  if (s.length < min)
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be at least ${min} chars`,
      details: { field },
    });
  if (s.length > max)
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be <= ${max} chars`,
      details: { field },
    });
  return s;
}

function assertEnum(v, field, allowed) {
  const s = assertString(v, field, { min: 1, max: 100 }).toUpperCase();
  if (!allowed.includes(s))
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} invalid`,
      details: { field, allowed },
    });
  return s;
}

function isEmail(v) {
  const s = String(v || "")
    .trim()
    .toLowerCase();
  return s.length >= 6 && s.includes("@") && s.includes(".");
}

function validateCreateReinsurer(req) {
  const b = req.body || {};

  assertString(b.name, "name", { min: 2, max: 120 });
  assertString(b.code, "code", { min: 2, max: 20 });
  assertString(b.country, "country", { min: 2, max: 60 });

  const rating = assertEnum(
    b.rating,
    "rating",
    Object.values(REINSURER_RATING),
  );
  const email = assertString(b.contactEmail, "contactEmail", {
    min: 6,
    max: 254,
  }).toLowerCase();
  if (!isEmail(email))
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "contactEmail must be valid",
      details: { field: "contactEmail" },
    });

  if (b.status !== undefined && b.status !== null) {
    assertEnum(b.status, "status", Object.values(REINSURER_STATUS));
  }
}

function validateListReinsurers(req) {
  const q = req.query || {};
  if (
    q.status &&
    !Object.values(REINSURER_STATUS).includes(String(q.status).toUpperCase())
  ) {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "Invalid status",
      details: { field: "status" },
    });
  }
  if (
    q.rating &&
    !Object.values(REINSURER_RATING).includes(String(q.rating).toUpperCase())
  ) {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "Invalid rating",
      details: { field: "rating" },
    });
  }
}

module.exports = {
  validateCreateReinsurer,
  validateListReinsurers,
};
