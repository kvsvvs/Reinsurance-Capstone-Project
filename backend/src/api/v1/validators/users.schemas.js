// src/presentation/validators/users.schemas.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");
const { ROLE_VALUES } = require("../../../shared/constants/roles");
const { PERMISSION_VALUES } = require("../../../shared/constants/permissions");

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

function assertArray(v, field, { min = 0, max = 200 } = {}) {
  if (!Array.isArray(v))
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be an array`,
      details: { field },
    });
  if (v.length < min)
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must have at least ${min} items`,
      details: { field },
    });
  if (v.length > max)
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must have <= ${max} items`,
      details: { field },
    });
  return v;
}

function assertEnum(v, field, allowed) {
  const s = assertString(v, field, { min: 1, max: 100 }).toUpperCase();
  if (!allowed.includes(s)) {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be one of: ${allowed.join(", ")}`,
      details: { field },
    });
  }
  return s;
}

function isEmail(v) {
  const s = String(v || "")
    .trim()
    .toLowerCase();
  return s.length >= 6 && s.includes("@") && s.includes(".");
}

function validateCreateUser(req) {
  const b = req.body || {};

  const username = assertString(b.username, "username", { min: 3, max: 50 });
  const email = assertString(b.email, "email", {
    min: 6,
    max: 254,
  }).toLowerCase();
  if (!isEmail(email))
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "email must be valid",
      details: { field: "email" },
    });

  // enterprise minimum
  assertString(b.password, "password", { min: 8, max: 2000 });

  const role = assertEnum(b.role, "role", ROLE_VALUES);

  if (b.permissions !== undefined) {
    const perms = assertArray(b.permissions, "permissions", {
      min: 0,
      max: 200,
    });
    for (const p of perms) {
      const key = assertString(p, "permissions[]", { min: 3, max: 120 });
      if (!PERMISSION_VALUES.includes(key)) {
        throw new ValidationError({
          code: "VALIDATION_ERROR",
          message: "permissions contains invalid key",
          details: { key },
        });
      }
    }
  }

  return { username, email, role };
}

function validateListUsers(req) {
  const q = req.query || {};
  // keep loose; usecase validates numeric conversions too
  if (
    q.status &&
    !["ACTIVE", "INACTIVE"].includes(String(q.status).toUpperCase())
  ) {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "status must be ACTIVE or INACTIVE",
      details: { field: "status" },
    });
  }
  if (q.role && !ROLE_VALUES.includes(String(q.role).toUpperCase())) {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "role invalid",
      details: { field: "role" },
    });
  }
}

function validateUpdateUserStatus(req) {
  const b = req.body || {};
  assertEnum(b.status, "status", ["ACTIVE", "INACTIVE"]);
}

function validateUpdateUserPermissions(req) {
  const b = req.body || {};
  const perms = assertArray(b.permissions, "permissions", { min: 0, max: 200 });
  for (const p of perms) {
    const key = assertString(p, "permissions[]", { min: 3, max: 120 });
    if (!PERMISSION_VALUES.includes(key)) {
      throw new ValidationError({
        code: "VALIDATION_ERROR",
        message: "permissions contains invalid key",
        details: { key },
      });
    }
  }
}

module.exports = {
  validateCreateUser,
  validateListUsers,
  validateUpdateUserStatus,
  validateUpdateUserPermissions,
};
