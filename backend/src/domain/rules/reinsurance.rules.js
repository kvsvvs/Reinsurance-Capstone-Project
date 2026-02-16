// src/domain/rules/reinsurance.rules.js
"use strict";

const ValidationError = require("../../shared/errors/ValidationError");
const ConflictError = require("../../shared/errors/ConflictError");
const { TREATY_TYPE } = require("../../shared/constants/reinsurance");

/**
 * Reinsurance rules (pure).
 * Validates treaty sets and basic business constraints.
 */

function assertTreatyIsApplicableToPolicy({ treaty, policy, asOf }) {
  if (!treaty) throw new ValidationError({ message: "treaty is required" });
  if (!policy) throw new ValidationError({ message: "policy is required" });

  if (treaty.status !== "ACTIVE") {
    throw new ConflictError({
      code: "TREATY_INACTIVE",
      message: `Treaty is not ACTIVE (status=${treaty.status})`,
      details: { treatyId: treaty.id, status: treaty.status },
    });
  }

  if (
    !Array.isArray(treaty.applicableLOBs) ||
    !treaty.applicableLOBs.includes(policy.lineOfBusiness)
  ) {
    throw new ConflictError({
      code: "TREATY_LOB_NOT_COVERED",
      message: "Treaty does not cover policy line of business",
      details: { treatyId: treaty.id, lob: policy.lineOfBusiness },
    });
  }

  const d = asOf ? new Date(asOf) : new Date();
  if (d < new Date(treaty.effectiveFrom) || d > new Date(treaty.effectiveTo)) {
    throw new ConflictError({
      code: "TREATY_NOT_EFFECTIVE",
      message: "Treaty not effective on given date",
      details: { treatyId: treaty.id, asOf: d.toISOString() },
    });
  }
}

/**
 * Ensures sum of QUOTA_SHARE shares does not exceed 100.
 * (SURPLUS treaties can be many; they’re constrained by retention/treatyLimit rather than share sum.)
 */
function assertQuotaShareTotalNotExceed100(treaties = []) {
  const quota = treaties.filter(
    (t) => t.treatyType === TREATY_TYPE.QUOTA_SHARE,
  );
  const total = quota.reduce(
    (acc, t) => acc + Number(t.sharePercentage || 0),
    0,
  );

  if (total > 100.000001) {
    throw new ConflictError({
      code: "QUOTA_SHARE_OVER_100",
      message: `Total QUOTA_SHARE percentage exceeds 100 (total=${total})`,
      details: { total },
    });
  }
}

/**
 * Basic treaty sanity checks used by allocation calculator.
 */
function assertTreatySanity(treaty) {
  if (!treaty) throw new ValidationError({ message: "treaty is required" });

  const pct = Number(treaty.sharePercentage);
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
    throw new ValidationError({
      code: "INVALID_TREATY_SHARE",
      message: "Treaty sharePercentage must be between 0 and 100",
      details: { treatyId: treaty.id, sharePercentage: treaty.sharePercentage },
    });
  }

  const treatyLimit = Number(treaty.treatyLimit);
  if (!Number.isFinite(treatyLimit) || treatyLimit < 0) {
    throw new ValidationError({
      code: "INVALID_TREATY_LIMIT",
      message: "Treaty treatyLimit must be a non-negative number",
      details: { treatyId: treaty.id, treatyLimit: treaty.treatyLimit },
    });
  }

  const retention = Number(treaty.retentionLimit);
  if (!Number.isFinite(retention) || retention < 0) {
    throw new ValidationError({
      code: "INVALID_RETENTION_LIMIT",
      message: "Treaty retentionLimit must be a non-negative number",
      details: { treatyId: treaty.id, retentionLimit: treaty.retentionLimit },
    });
  }
}

module.exports = {
  assertTreatyIsApplicableToPolicy,
  assertQuotaShareTotalNotExceed100,
  assertTreatySanity,
};
