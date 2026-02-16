// src/presentation/validators/claims.schemas.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

function assertString(v, field, { min = 1, max = 2000 } = {}) {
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

function assertOptionalString(v, field, { min = 1, max = 2000 } = {}) {
  if (v === undefined || v === null || v === "") return undefined;
  return assertString(String(v), field, { min, max });
}

function assertOptionalNumber(v, field, { min = null, max = null } = {}) {
  if (v === undefined || v === null || v === "") return undefined;
  return assertNumber(v, field, { min, max });
}

function assertOptionalDate(v, field) {
  if (v === undefined || v === null || v === "") return undefined;
  return assertDate(v, field);
}

function assertOptionalBoolean(v, field) {
  if (v === undefined || v === null || v === "") return undefined;
  if (v === true || v === false) return v;

  const s = String(v).trim().toLowerCase();
  if (s === "true") return true;
  if (s === "false") return false;

  throw new ValidationError({
    code: "VALIDATION_ERROR",
    message: `${field} must be a boolean`,
    details: { field },
  });
}

function assertOptionalEnum(v, field, allowed) {
  if (v === undefined || v === null || v === "") return undefined;
  const s = String(v).trim();
  if (!allowed.includes(s))
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: `${field} must be one of: ${allowed.join(", ")}`,
      details: { field, allowed },
    });
  return s;
}

function validateSubmitClaim(req) {
  const b = req.body || {};
  assertString(b.policyId, "policyId", { min: 12, max: 50 });
  assertNumber(b.claimAmount, "claimAmount", { min: 1 });
  assertDate(b.incidentDate, "incidentDate");
  assertDate(b.reportedDate, "reportedDate");
  if (b.remarks !== undefined && b.remarks !== null) {
    assertString(b.remarks, "remarks", { min: 1, max: 2000 });
  }
}

function validateReviewClaim(req) {
  const b = req.body || {};
  if (b.remarks !== undefined && b.remarks !== null) {
    assertString(b.remarks, "remarks", { min: 1, max: 2000 });
  }
}

function validateApproveClaim(req) {
  const b = req.body || {};
  assertNumber(b.approvedAmount, "approvedAmount", { min: 1 });
  if (b.remarks !== undefined && b.remarks !== null) {
    assertString(b.remarks, "remarks", { min: 1, max: 2000 });
  }
}

function validateRejectClaim(req) {
  const b = req.body || {};
  if (b.reason !== undefined && b.reason !== null) {
    assertString(b.reason, "reason", { min: 1, max: 2000 });
  }
}

function validateSettleClaim(req) {
  const b = req.body || {};
  if (b.remarks !== undefined && b.remarks !== null) {
    assertString(b.remarks, "remarks", { min: 1, max: 2000 });
  }
}

function validateListClaims(req) {
  const q = req.query || {};

  // Pagination + sorting
  const page = assertOptionalNumber(q.page, "page", { min: 1 });
  const limit = assertOptionalNumber(q.limit, "limit", { min: 1, max: 100 });

  // allow sortBy + sortOrder (frontend uses these)
  const sortBy = assertOptionalEnum(q.sortBy, "sortBy", [
    "createdAt",
    "updatedAt",
    "reportedDate",
    "incidentDate",
    "claimAmount",
    "status",
  ]);

  const sortOrder = assertOptionalEnum(q.sortOrder, "sortOrder", [
    "asc",
    "desc",
  ]);

  // Filters
  assertOptionalString(q.q, "q", { min: 1, max: 100 });

  // keep status flexible (string) to avoid tight coupling here
  assertOptionalString(q.status, "status", { min: 2, max: 40 });

  assertOptionalString(q.policyId, "policyId", { min: 12, max: 50 });
  assertOptionalString(q.handledBy, "handledBy", { min: 12, max: 50 });

  assertOptionalBoolean(q.fraudFlag, "fraudFlag");

  assertOptionalDate(q.reportedFrom, "reportedFrom");
  assertOptionalDate(q.reportedTo, "reportedTo");

  // No return needed; validateRequest middleware will proceed if no errors
  void page;
  void limit;
  void sortBy;
  void sortOrder;
}

module.exports = {
  validateSubmitClaim,
  validateReviewClaim,
  validateApproveClaim,
  validateRejectClaim,
  validateSettleClaim,
  validateListClaims,
};
