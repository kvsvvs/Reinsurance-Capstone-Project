// src/domain/rules/claimWorkflow.rules.js
"use strict";

const ConflictError = require("../../shared/errors/ConflictError");
const ValidationError = require("../../shared/errors/ValidationError");
const { CLAIM_WORKFLOW } = require("../../shared/constants/claims");

/**
 * Claim workflow rules (pure).
 */

function assertValidStatus(status) {
  if (!status || typeof status !== "string") {
    throw new ValidationError({
      message: "Claim status is required",
      details: { status },
    });
  }
}

function canTransition(fromStatus, toStatus) {
  assertValidStatus(fromStatus);
  assertValidStatus(toStatus);

  const allowed = CLAIM_WORKFLOW.TRANSITIONS[fromStatus] || [];
  return allowed.includes(toStatus);
}

function assertTransition(fromStatus, toStatus) {
  if (!canTransition(fromStatus, toStatus)) {
    throw new ConflictError({
      code: "CLAIM_INVALID_TRANSITION",
      message: `Claim cannot transition from ${fromStatus} to ${toStatus}`,
      details: { fromStatus, toStatus },
    });
  }
}

function assertCanReview(status) {
  if (!canTransition(status, "IN_REVIEW")) {
    throw new ConflictError({
      code: "CLAIM_CANNOT_REVIEW",
      message: `Claim cannot be moved to IN_REVIEW from ${status}`,
      details: { status },
    });
  }
}

function assertCanApprove(status) {
  if (!canTransition(status, "APPROVED")) {
    throw new ConflictError({
      code: "CLAIM_CANNOT_APPROVE",
      message: `Claim cannot be approved from ${status}`,
      details: { status },
    });
  }
}

function assertCanReject(status) {
  if (!canTransition(status, "REJECTED")) {
    throw new ConflictError({
      code: "CLAIM_CANNOT_REJECT",
      message: `Claim cannot be rejected from ${status}`,
      details: { status },
    });
  }
}

function assertCanSettle(status) {
  if (!canTransition(status, "SETTLED")) {
    throw new ConflictError({
      code: "CLAIM_CANNOT_SETTLE",
      message: `Claim cannot be settled from ${status}`,
      details: { status },
    });
  }
}

module.exports = {
  canTransition,
  assertTransition,
  assertCanReview,
  assertCanApprove,
  assertCanReject,
  assertCanSettle,
};
