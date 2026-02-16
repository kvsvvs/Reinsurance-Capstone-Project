// src/domain/rules/fraud.rules.js
"use strict";

const ValidationError = require("../../shared/errors/ValidationError");

/**
 * Fraud rules (pure, rule-based).
 * For demo: return { fraudFlag, reasons[] }.
 * These can later be replaced with a scoring engine.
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

function evaluateFraudSignals({
  policy,
  claim,
  priorClaimsCountLast30Days = 0,
} = {}) {
  if (!policy)
    throw new ValidationError({
      message: "policy is required for fraud evaluation",
    });
  if (!claim)
    throw new ValidationError({
      message: "claim is required for fraud evaluation",
    });

  const reasons = [];

  const effectiveFrom = _toDate(policy.effectiveFrom, "policy.effectiveFrom");
  const incidentDate = _toDate(claim.incidentDate, "claim.incidentDate");
  const reportedDate = _toDate(claim.reportedDate, "claim.reportedDate");

  // Rule 1: Claim very soon after policy start
  const daysFromStart = Math.floor(
    (incidentDate.getTime() - effectiveFrom.getTime()) / (24 * 3600 * 1000),
  );
  if (daysFromStart >= 0 && daysFromStart <= 7) {
    reasons.push("CLAIM_WITHIN_7_DAYS_OF_POLICY_START");
  }

  // Rule 2: Late reporting
  const reportLagDays = Math.floor(
    (reportedDate.getTime() - incidentDate.getTime()) / (24 * 3600 * 1000),
  );
  if (reportLagDays > 30) {
    reasons.push("REPORTED_AFTER_30_DAYS");
  }

  // Rule 3: High claim vs premium (simple heuristic)
  const claimAmount = Number(claim.claimAmount);
  const premium = Number(policy.premium);
  if (Number.isFinite(claimAmount) && Number.isFinite(premium) && premium > 0) {
    const ratio = claimAmount / premium;
    if (ratio >= 20) reasons.push("CLAIM_TO_PREMIUM_RATIO_GE_20");
  }

  // Rule 4: Multiple claims in short time window (pass in from usecase)
  if (Number(priorClaimsCountLast30Days) >= 2) {
    reasons.push("MULTIPLE_CLAIMS_LAST_30_DAYS");
  }

  return {
    fraudFlag: reasons.length > 0,
    fraudReasons: reasons,
  };
}

module.exports = {
  evaluateFraudSignals,
};
