// src/domain/rules/coverage.rules.js
"use strict";

const ValidationError = require("../../shared/errors/ValidationError");
const ConflictError = require("../../shared/errors/ConflictError");
const { POLICY_STATUS } = require("../../shared/constants/policy");

/**
 * Coverage rules (pure).
 * Checks whether a claim is even eligible based on policy term and status.
 */

function _toDate(value, label) {
  const d = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(d.getTime())) {
    throw new ValidationError({
      code: "INVALID_DATE",
      message: `${label} is invalid`,
      details: { value },
    });
  }
  return d;
}

function checkPolicyActiveForClaim(policy, incidentDate) {
  if (!policy) {
    throw new ValidationError({
      code: "POLICY_REQUIRED",
      message: "Policy is required for coverage checks",
    });
  }

  if (policy.status !== POLICY_STATUS.ACTIVE) {
    return {
      passed: false,
      reason: `Policy is not ACTIVE (status=${policy.status})`,
    };
  }

  const incident = _toDate(incidentDate, "incidentDate");
  const from = _toDate(policy.effectiveFrom, "policy.effectiveFrom");
  const to = _toDate(policy.effectiveTo, "policy.effectiveTo");

  if (incident < from || incident > to) {
    return {
      passed: false,
      reason: "Incident date is outside policy coverage period",
    };
  }

  return { passed: true, reason: "" };
}

/**
 * Very basic financial coverage check for demo:
 * - claimAmount must not exceed sumInsured
 * - returns maxPayable snapshot used by approval UI
 */
function checkClaimAmountAgainstCoverage(policy, claimAmount) {
  if (!policy) throw new ValidationError({ message: "Policy is required" });
  const amt = Number(claimAmount);
  if (!Number.isFinite(amt) || amt < 0) {
    throw new ValidationError({
      code: "INVALID_CLAIM_AMOUNT",
      message: "claimAmount must be a non-negative number",
    });
  }

  const sumInsured = Number(policy.sumInsured);
  if (!Number.isFinite(sumInsured) || sumInsured < 0) {
    throw new ConflictError({
      code: "POLICY_SUM_INSURED_INVALID",
      message: "Policy sumInsured is invalid",
      details: { sumInsured: policy.sumInsured },
    });
  }

  const maxPayable = Math.min(amt, sumInsured);
  const passed = amt <= sumInsured;

  return {
    passed,
    reason: passed ? "" : "Claim amount exceeds sum insured",
    maxPayable,
    deductible: 0,
  };
}

module.exports = {
  checkPolicyActiveForClaim,
  checkClaimAmountAgainstCoverage,
};
