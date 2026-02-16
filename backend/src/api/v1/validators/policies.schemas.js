// src/presentation/validators/policies.schemas.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");
const {
  LINE_OF_BUSINESS_VALUES,
  INSURED_TYPE_VALUES,
  POLICY_STATUS_VALUES,
} = require("../../../shared/constants/policy");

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

function validateCreateDraftPolicy(req) {
  const b = req.body || {};

  assertString(b.insuredName, "insuredName", { min: 2, max: 200 });
  assertEnum(b.insuredType, "insuredType", INSURED_TYPE_VALUES);
  assertEnum(b.lineOfBusiness, "lineOfBusiness", LINE_OF_BUSINESS_VALUES);

  assertNumber(b.sumInsured, "sumInsured", { min: 1 });
  assertNumber(b.premium, "premium", { min: 0 });

  // retentionLimit optional but recommended
  if (b.retentionLimit !== undefined && b.retentionLimit !== null) {
    assertNumber(b.retentionLimit, "retentionLimit", { min: 0 });
  }

  const from = assertDate(b.effectiveFrom, "effectiveFrom");
  const to = assertDate(b.effectiveTo, "effectiveTo");
  if (from > to)
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "effectiveFrom must be <= effectiveTo",
      details: { field: "effectiveFrom" },
    });

  // riskCategory optional
  if (b.riskCategory !== undefined && b.riskCategory !== null) {
    assertString(b.riskCategory, "riskCategory", { min: 1, max: 50 });
  }
}

function validateUpdateDraftPolicy(req) {
  const b = req.body || {};
  const allowed = new Set([
    "insuredName",
    "insuredType",
    "lineOfBusiness",
    "sumInsured",
    "premium",
    "retentionLimit",
    "riskCategory",
    "effectiveFrom",
    "effectiveTo",
  ]);

  if (!Object.keys(b).length) {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "Body cannot be empty",
    });
  }

  for (const k of Object.keys(b)) {
    if (!allowed.has(k)) {
      throw new ValidationError({
        code: "VALIDATION_ERROR",
        message: `Field not allowed: ${k}`,
        details: { field: k },
      });
    }
  }

  if (b.insuredName !== undefined)
    assertString(b.insuredName, "insuredName", { min: 2, max: 200 });
  if (b.insuredType !== undefined)
    assertEnum(b.insuredType, "insuredType", INSURED_TYPE_VALUES);
  if (b.lineOfBusiness !== undefined)
    assertEnum(b.lineOfBusiness, "lineOfBusiness", LINE_OF_BUSINESS_VALUES);
  if (b.sumInsured !== undefined)
    assertNumber(b.sumInsured, "sumInsured", { min: 1 });
  if (b.premium !== undefined) assertNumber(b.premium, "premium", { min: 0 });
  if (b.retentionLimit !== undefined)
    assertNumber(b.retentionLimit, "retentionLimit", { min: 0 });
  if (b.riskCategory !== undefined)
    assertString(b.riskCategory, "riskCategory", { min: 1, max: 50 });

  // validate dates together if either provided
  const from =
    b.effectiveFrom !== undefined
      ? assertDate(b.effectiveFrom, "effectiveFrom")
      : null;
  const to =
    b.effectiveTo !== undefined
      ? assertDate(b.effectiveTo, "effectiveTo")
      : null;
  if (from && to && from > to) {
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "effectiveFrom must be <= effectiveTo",
    });
  }
}

function validateSubmitPolicy(_req) {
  // no body expected
}

function validateApprovePolicy(req) {
  const b = req.body || {};
  if (b.allocationAsOf !== undefined && b.allocationAsOf !== null) {
    assertDate(b.allocationAsOf, "allocationAsOf");
  }
}

function validateRejectPolicy(req) {
  const b = req.body || {};
  if (b.reason !== undefined && b.reason !== null) {
    assertString(b.reason, "reason", { min: 1, max: 500 });
  }
}

function validateEndorsePolicy(req) {
  const b = req.body || {};
  const allowed = new Set([
    "sumInsured",
    "premium",
    "retentionLimit",
    "riskCategory",
    "effectiveTo",
  ]);
  if (!Object.keys(b).length)
    throw new ValidationError({
      code: "VALIDATION_ERROR",
      message: "Body cannot be empty",
    });
  for (const k of Object.keys(b)) {
    if (!allowed.has(k)) {
      throw new ValidationError({
        code: "VALIDATION_ERROR",
        message: `Field not allowed for endorsement: ${k}`,
        details: { field: k },
      });
    }
  }
  if (b.sumInsured !== undefined)
    assertNumber(b.sumInsured, "sumInsured", { min: 1 });
  if (b.premium !== undefined) assertNumber(b.premium, "premium", { min: 0 });
  if (b.retentionLimit !== undefined)
    assertNumber(b.retentionLimit, "retentionLimit", { min: 0 });
  if (b.riskCategory !== undefined)
    assertString(b.riskCategory, "riskCategory", { min: 1, max: 50 });
  if (b.effectiveTo !== undefined) assertDate(b.effectiveTo, "effectiveTo");
}

function validateGetPolicyDetails(_req) {
  // params validated by router
}

function validateListPolicies(req) {
  const q = req.query || {};

  // page/limit
  if (q.page !== undefined)
    assertNumber(q.page, "page", { min: 1, max: 100000 });
  if (q.limit !== undefined)
    assertNumber(q.limit, "limit", { min: 1, max: 100 });

  // sortBy/sortOrder
  if (q.sortBy !== undefined) {
    const sortBy = assertString(q.sortBy, "sortBy", { min: 1, max: 50 });

    // allow-list sortBy (match your schema fields)
    const allowedSortBy = [
      "createdAt",
      "updatedAt",
      "status",
      "insuredName",
      "lineOfBusiness",
      "effectiveFrom",
      "effectiveTo",
      "sumInsured",
      "premium",
    ];
    if (!allowedSortBy.includes(sortBy)) {
      throw new ValidationError({
        code: "VALIDATION_ERROR",
        message: "sortBy is not allowed",
        details: { field: "sortBy", allowed: allowedSortBy },
      });
    }
  }

  if (q.sortOrder !== undefined) {
    const so = assertString(q.sortOrder, "sortOrder", {
      min: 3,
      max: 4,
    }).toLowerCase();
    if (!["asc", "desc"].includes(so)) {
      throw new ValidationError({
        code: "VALIDATION_ERROR",
        message: "sortOrder must be asc or desc",
        details: { field: "sortOrder" },
      });
    }
  }

  // filters
  if (q.status !== undefined)
    assertEnum(q.status, "status", POLICY_STATUS_VALUES);
  if (q.lob !== undefined) assertEnum(q.lob, "lob", LINE_OF_BUSINESS_VALUES);

  // search query
  if (q.q !== undefined) assertString(q.q, "q", { min: 1, max: 200 });
}

module.exports = {
  validateCreateDraftPolicy,
  validateUpdateDraftPolicy,
  validateSubmitPolicy,
  validateApprovePolicy,
  validateRejectPolicy,
  validateEndorsePolicy,
  validateGetPolicyDetails,
  validateListPolicies,
};
