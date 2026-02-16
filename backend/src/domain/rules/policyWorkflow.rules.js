// src/domain/rules/policyWorkflow.rules.js
"use strict";

const ConflictError = require("../../shared/errors/ConflictError");
const ValidationError = require("../../shared/errors/ValidationError");
const {
  POLICY_STATUS,
  POLICY_WORKFLOW,
} = require("../../shared/constants/policy");

/**
 * Policy workflow rules (pure).
 * These rules enforce allowed state transitions and action constraints.
 */

function assertValidStatus(status) {
  if (!status || typeof status !== "string") {
    throw new ValidationError({
      message: "Policy status is required",
      details: { status },
    });
  }
}

function canTransition(fromStatus, toStatus) {
  assertValidStatus(fromStatus);
  assertValidStatus(toStatus);

  const allowed = POLICY_WORKFLOW.TRANSITIONS[fromStatus] || [];
  return allowed.includes(toStatus);
}

function assertTransition(fromStatus, toStatus) {
  if (!canTransition(fromStatus, toStatus)) {
    throw new ConflictError({
      code: "POLICY_INVALID_TRANSITION",
      message: `Policy cannot transition from ${fromStatus} to ${toStatus}`,
      details: { fromStatus, toStatus },
    });
  }
}

function assertCanSubmit(status) {
  if (status !== POLICY_STATUS.DRAFT) {
    throw new ConflictError({
      code: "POLICY_CANNOT_SUBMIT",
      message: `Only DRAFT policies can be submitted. Current status: ${status}`,
      details: { status },
    });
  }
}

function assertCanApprove(status) {
  if (status !== POLICY_STATUS.PENDING_APPROVAL) {
    throw new ConflictError({
      code: "POLICY_CANNOT_APPROVE",
      message: `Only PENDING_APPROVAL policies can be approved. Current status: ${status}`,
      details: { status },
    });
  }
}

function assertCanReject(status) {
  if (status !== POLICY_STATUS.PENDING_APPROVAL) {
    throw new ConflictError({
      code: "POLICY_CANNOT_REJECT",
      message: `Only PENDING_APPROVAL policies can be rejected. Current status: ${status}`,
      details: { status },
    });
  }
}

function assertCanEndorse(status) {
  if (status !== POLICY_STATUS.ACTIVE) {
    throw new ConflictError({
      code: "POLICY_CANNOT_ENDORSE",
      message: `Only ACTIVE policies can be endorsed. Current status: ${status}`,
      details: { status },
    });
  }
}

module.exports = {
  canTransition,
  assertTransition,
  assertCanSubmit,
  assertCanApprove,
  assertCanReject,
  assertCanEndorse,
};
