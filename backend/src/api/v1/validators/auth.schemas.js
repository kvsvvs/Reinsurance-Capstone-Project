// src/presentation/validators/auth.schemas.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

function isEmail(v) {
  const s = String(v || "")
    .trim()
    .toLowerCase();
  // pragmatic email validation for enterprise APIs (avoid over-regex)
  return s.length >= 6 && s.includes("@") && s.includes(".");
}

function assertString(v, field, { min = 1, max = 255 } = {}) {
  if (typeof v !== "string") {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be a string`,
      details: { field },
    });
  }
  const s = v.trim();
  if (s.length < min) {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be at least ${min} chars`,
      details: { field },
    });
  }
  if (s.length > max) {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be <= ${max} chars`,
      details: { field },
    });
  }
  return s;
}

function assertBooleanOptional(v, field) {
  if (v === undefined || v === null) return undefined;
  if (typeof v !== "boolean") {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be boolean`,
      details: { field },
    });
  }
  return v;
}

function validateLogin(req) {
  const body = req.body || {};
  const email = assertString(body.email, "email", {
    min: 6,
    max: 254,
  }).toLowerCase();
  if (!isEmail(email)) {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "email must be valid",
      details: { field: "email" },
    });
  }
  assertString(body.password, "password", { min: 8, max: 2000 });
}

function validateRefresh(req) {
  const body = req.body || {};
  assertString(body.refreshToken, "refreshToken", { min: 20, max: 5000 });
}

function validateLogout(req) {
  const body = req.body || {};
  if (body.refreshToken !== undefined && body.refreshToken !== null) {
    assertString(body.refreshToken, "refreshToken", { min: 20, max: 5000 });
  }
  assertBooleanOptional(body.allDevices, "allDevices");
}

module.exports = {
  validateLogin,
  validateRefresh,
  validateLogout,
};
