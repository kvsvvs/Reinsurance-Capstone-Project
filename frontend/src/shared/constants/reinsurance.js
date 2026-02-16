// src/shared/constants/reinsurance.js
"use strict";

/**
 * reinsurance.js
 * Reinsurance / allocation UI constants + helpers.
 * Keep in sync with backend allocation validation payload.
 */

export const ALLOCATION_VALIDATION_LEVEL = Object.freeze({
  OK: "OK",
  WARNINGS: "WARNINGS",
  ERRORS: "ERRORS",
});

export const TREATY_TYPE = Object.freeze({
  QUOTA_SHARE: "QUOTA_SHARE",
  SURPLUS: "SURPLUS",
  XOL: "XOL", // excess of loss
});

export const TREATY_TYPE_LABELS = Object.freeze({
  [TREATY_TYPE.QUOTA_SHARE]: "Quota Share",
  [TREATY_TYPE.SURPLUS]: "Surplus",
  [TREATY_TYPE.XOL]: "Excess of Loss (XoL)",
});

/**
 * Allocation banner helper
 * Expects backend shape:
 * allocation.validation.warnings/errors arrays (or similar)
 */
export function getAllocationValidationLevel(allocationValidation) {
  const warnings = allocationValidation?.warnings || [];
  const errors = allocationValidation?.errors || [];

  if (Array.isArray(errors) && errors.length > 0)
    return ALLOCATION_VALIDATION_LEVEL.ERRORS;
  if (Array.isArray(warnings) && warnings.length > 0)
    return ALLOCATION_VALIDATION_LEVEL.WARNINGS;
  return ALLOCATION_VALIDATION_LEVEL.OK;
}
