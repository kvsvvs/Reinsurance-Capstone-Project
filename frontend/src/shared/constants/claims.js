// src/shared/constants/claims.js
"use strict";

/**
 * claims.js
 * Claim status/state machine + helpers.
 * Keep values aligned with backend claim status enum.
 */

export const CLAIM_STATUS = Object.freeze({
  SUBMITTED: "SUBMITTED",
  IN_REVIEW: "IN_REVIEW",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  SETTLED: "SETTLED",
});

export const CLAIM_STATUS_LABELS = Object.freeze({
  [CLAIM_STATUS.SUBMITTED]: "Submitted",
  [CLAIM_STATUS.IN_REVIEW]: "In Review",
  [CLAIM_STATUS.APPROVED]: "Approved",
  [CLAIM_STATUS.REJECTED]: "Rejected",
  [CLAIM_STATUS.SETTLED]: "Settled",
});

/**
 * UI timeline order
 */
export const CLAIM_STATUS_FLOW = Object.freeze([
  CLAIM_STATUS.SUBMITTED,
  CLAIM_STATUS.IN_REVIEW,
  CLAIM_STATUS.APPROVED,
  CLAIM_STATUS.SETTLED,
]);

/**
 * Action guards (match backend domain rules)
 * Backend transitions:
 * SUBMITTED -> IN_REVIEW
 * IN_REVIEW -> APPROVED | REJECTED
 * APPROVED -> SETTLED
 */
export function canReviewClaim(status) {
  return status === CLAIM_STATUS.SUBMITTED;
}
export function canApproveClaim(status) {
  return status === CLAIM_STATUS.IN_REVIEW;
}
export function canRejectClaim(status) {
  return status === CLAIM_STATUS.IN_REVIEW;
}
export function canSettleClaim(status) {
  return status === CLAIM_STATUS.APPROVED;
}

/**
 * Optional: fraud flags
 */
export const FRAUD_FLAG_LEVEL = Object.freeze({
  NONE: "NONE",
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
});
