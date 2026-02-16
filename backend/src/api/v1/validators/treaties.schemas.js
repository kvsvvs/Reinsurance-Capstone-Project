// src/presentation/validators/treaties.schemas.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");
const { TREATY_TYPE_VALUES } = require("../../../shared/constants/reinsurance");
const { LINE_OF_BUSINESS_VALUES } = require("../../../shared/constants/policy");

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

function assertNumber(v, field, { min = null, max = null } = {}) {
  const n = Number(v);
  if (!Number.isFinite(n))
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be a number`,
      details: { field },
    });
  if (min !== null && n < min)
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be >= ${min}`,
      details: { field },
    });
  if (max !== null && n > max)
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be <= ${max}`,
      details: { field },
    });
  return n;
}

function assertDate(v, field) {
  const d = new Date(v);
  if (!Number.isFinite(d.getTime()))
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be a valid date`,
      details: { field },
    });
  return d;
}

function assertArray(v, field, { min = 0, max = 20 } = {}) {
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

function validateCreateTreaty(req) {
  const b = req.body || {};

  assertString(b.treatyName, "treatyName", { min: 2, max: 120 });
  assertEnum(b.treatyType, "treatyType", TREATY_TYPE_VALUES);
  assertString(b.reinsurerId, "reinsurerId", { min: 12, max: 50 });

  assertNumber(b.sharePercentage, "sharePercentage", { min: 0, max: 100 });
  assertNumber(b.retentionLimit, "retentionLimit", { min: 0 });
  assertNumber(b.treatyLimit, "treatyLimit", { min: 0 });

  const lobs = assertArray(b.applicableLOBs, "applicableLOBs", {
    min: 1,
    max: 10,
  });
  for (const lob of lobs) {
    const key = assertEnum(lob, "applicableLOBs[]", LINE_OF_BUSINESS_VALUES);
    if (!LINE_OF_BUSINESS_VALUES.includes(key)) {
      throw new ValidationError({
        code: "VALIDATION_ERROR",
        message: "Invalid LOB",
        details: { lob },
      });
    }
  }

  const from = assertDate(b.effectiveFrom, "effectiveFrom");
  const to = assertDate(b.effectiveTo, "effectiveTo");
  if (from > to)
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "effectiveFrom must be <= effectiveTo",
    });

  if (b.status !== undefined && b.status !== null) {
    assertEnum(b.status, "status", ["ACTIVE", "EXPIRED"]);
  }
  if (b.priority !== undefined && b.priority !== null) {
    const pr = assertNumber(b.priority, "priority", { min: 1, max: 1000 });
    if (!Number.isInteger(pr))
      throw new ValidationError({
        code: "VALIDATION_ERROR",
        message: "priority must be an integer",
      });
  }
}

function validateUpdateTreaty(req) {
  const b = req.body || {};
  if (!Object.keys(b).length)
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "Body cannot be empty",
    });

  const allowed = new Set([
    "treatyName",
    "treatyType",
    "reinsurerId",
    "sharePercentage",
    "retentionLimit",
    "treatyLimit",
    "applicableLOBs",
    "effectiveFrom",
    "effectiveTo",
    "status",
    "priority",
  ]);

  for (const k of Object.keys(b)) {
    if (!allowed.has(k))
      throw new ValidationError({
        code: "VALIDATION_ERROR",
        message: `Field not allowed: ${k}`,
        details: { field: k },
      });
  }

  if (b.treatyName !== undefined)
    assertString(b.treatyName, "treatyName", { min: 2, max: 120 });
  if (b.treatyType !== undefined)
    assertEnum(b.treatyType, "treatyType", TREATY_TYPE_VALUES);
  if (b.reinsurerId !== undefined)
    assertString(b.reinsurerId, "reinsurerId", { min: 12, max: 50 });
  if (b.sharePercentage !== undefined)
    assertNumber(b.sharePercentage, "sharePercentage", { min: 0, max: 100 });
  if (b.retentionLimit !== undefined)
    assertNumber(b.retentionLimit, "retentionLimit", { min: 0 });
  if (b.treatyLimit !== undefined)
    assertNumber(b.treatyLimit, "treatyLimit", { min: 0 });

  if (b.applicableLOBs !== undefined) {
    const lobs = assertArray(b.applicableLOBs, "applicableLOBs", {
      min: 1,
      max: 10,
    });
    for (const lob of lobs)
      assertEnum(lob, "applicableLOBs[]", LINE_OF_BUSINESS_VALUES);
  }

  if (b.effectiveFrom !== undefined)
    assertDate(b.effectiveFrom, "effectiveFrom");
  if (b.effectiveTo !== undefined) assertDate(b.effectiveTo, "effectiveTo");

  if (b.status !== undefined)
    assertEnum(b.status, "status", ["ACTIVE", "EXPIRED"]);
  if (b.priority !== undefined) {
    const pr = assertNumber(b.priority, "priority", { min: 1, max: 1000 });
    if (!Number.isInteger(pr))
      throw new ValidationError({
        code: "VALIDATION_ERROR",
        message: "priority must be an integer",
      });
  }
}

function validateListTreaties(req) {
  const q = req.query || {};
  if (
    q.treatyType &&
    !TREATY_TYPE_VALUES.includes(String(q.treatyType).toUpperCase())
  ) {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "Invalid treatyType",
      details: { field: "treatyType" },
    });
  }
  if (q.lob && !LINE_OF_BUSINESS_VALUES.includes(String(q.lob).toUpperCase())) {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "Invalid lob",
      details: { field: "lob" },
    });
  }
  if (q.asOf) {
    const d = new Date(q.asOf);
    if (!Number.isFinite(d.getTime()))
      throw new ValidationError({
        code: "VALIDATION_ERROR",
        message: "asOf must be a valid date",
      });
  }
}

module.exports = {
  validateCreateTreaty,
  validateUpdateTreaty,
  validateListTreaties,
};
