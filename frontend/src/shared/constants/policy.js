// src/shared/constants/policy.js
"use strict";

/**
 * policy.js
 * Policy enums + UI helpers.
 * Keep values aligned with backend enums (insuredType, lineOfBusiness, status, etc.)
 */

export const POLICY_STATUS = Object.freeze({
  DRAFT: "DRAFT",
  PENDING_APPROVAL: "PENDING_APPROVAL",
  ACTIVE: "ACTIVE",
  SUSPENDED: "SUSPENDED",
  EXPIRED: "EXPIRED",
});

export const INSURED_TYPE = Object.freeze({
  INDIVIDUAL: "INDIVIDUAL",
  CORPORATE: "CORPORATE",
});

export const LINE_OF_BUSINESS = Object.freeze({
  HEALTH: "HEALTH",
  MOTOR: "MOTOR",
  LIFE: "LIFE",
  PROPERTY: "PROPERTY",
});

export const RISK_CATEGORY = Object.freeze({
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
});

export const POLICY_STATUS_LABELS = Object.freeze({
  [POLICY_STATUS.DRAFT]: "Draft",
  [POLICY_STATUS.PENDING_APPROVAL]: "Pending Approval",
  [POLICY_STATUS.ACTIVE]: "Active",
  [POLICY_STATUS.SUSPENDED]: "Suspended",
  [POLICY_STATUS.EXPIRED]: "Expired",
});

export const INSURED_TYPE_LABELS = Object.freeze({
  [INSURED_TYPE.INDIVIDUAL]: "Individual",
  [INSURED_TYPE.CORPORATE]: "Corporate",
});

export const LOB_LABELS = Object.freeze({
  [LINE_OF_BUSINESS.HEALTH]: "Health",
  [LINE_OF_BUSINESS.MOTOR]: "Motor",
  [LINE_OF_BUSINESS.LIFE]: "Life",
  [LINE_OF_BUSINESS.PROPERTY]: "Property",
});

/**
 * Workflow guard helpers (used to enable/disable action buttons in UI)
 * Backend workflow:
 * - DRAFT -> PENDING_APPROVAL (submit)
 * - PENDING_APPROVAL -> ACTIVE (approve)
 * - PENDING_APPROVAL -> DRAFT (reject)
 * - ACTIVE -> SUSPENDED/EXPIRED
 * - SUSPENDED -> ACTIVE/EXPIRED
 */
export function canSubmitPolicy(status) {
  return status === POLICY_STATUS.DRAFT;
}
export function canApprovePolicy(status) {
  return status === POLICY_STATUS.PENDING_APPROVAL;
}
export function canRejectPolicy(status) {
  return status === POLICY_STATUS.PENDING_APPROVAL;
}
export function canEndorsePolicy(status) {
  // Backend doesn't have ENDORSED; endorsements typically apply to ACTIVE policies
  return status === POLICY_STATUS.ACTIVE;
}
