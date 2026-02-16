// src/domain/calculators/reinsuranceAllocation.calculator.js
"use strict";

const ValidationError = require("../../shared/errors/ValidationError");
const {
  isNumber,
  round,
  percentOf,
  reconcileAllocations,
} = require("../../shared/utils/math");

const {
  TREATY_TYPE,
  ALLOCATION_VALIDATION,
} = require("../../shared/constants/reinsurance");
const { POLICY_STATUS } = require("../../shared/constants/policy");

const {
  assertQuotaShareTotalNotExceed100,
  assertTreatySanity,
} = require("../rules/reinsurance.rules");

function calculateReinsuranceAllocation({
  policy,
  treaties = [],
  options = {},
} = {}) {
  if (!policy) {
    throw new ValidationError({
      code: "POLICY_REQUIRED",
      message: "policy is required",
    });
  }
  if (!Array.isArray(treaties)) {
    throw new ValidationError({
      code: "TREATIES_INVALID",
      message: "treaties must be an array",
    });
  }

  const allowInactivePolicy = Boolean(options.allowInactivePolicy);

  if (
    !allowInactivePolicy &&
    policy.status &&
    policy.status !== POLICY_STATUS.ACTIVE
  ) {
    // In many firms, allocation snapshot is created at activation.
    // For previews, pass allowInactivePolicy=true.
    throw new ValidationError({
      code: "POLICY_NOT_ACTIVE",
      message: `Policy must be ACTIVE to calculate allocation (status=${policy.status})`,
      details: { status: policy.status },
    });
  }

  const sumInsured = Number(policy.sumInsured);
  if (!isNumber(sumInsured) || sumInsured < 0) {
    throw new ValidationError({
      code: "INVALID_SUM_INSURED",
      message: "policy.sumInsured must be a non-negative number",
      details: { sumInsured: policy.sumInsured },
    });
  }

  const policyRetention = isNumber(Number(policy.retentionLimit))
    ? Number(policy.retentionLimit)
    : 0;
  if (policyRetention < 0) {
    throw new ValidationError({
      code: "INVALID_RETENTION",
      message: "policy.retentionLimit must be a non-negative number",
      details: { retentionLimit: policy.retentionLimit },
    });
  }

  // Defensive sanity checks on treaties
  for (const t of treaties) assertTreatySanity(t);

  // Quota share shares must not exceed 100 across quota treaties
  assertQuotaShareTotalNotExceed100(treaties);

  // Deterministic ordering
  const ordered = [...treaties].sort((a, b) => {
    const pa = Number.isInteger(a.priority) ? a.priority : 100;
    const pb = Number.isInteger(b.priority) ? b.priority : 100;
    if (pa !== pb) return pa - pb;
    // stable tie-breakers
    const na = String(a.treatyName || "");
    const nb = String(b.treatyName || "");
    if (na !== nb) return na.localeCompare(nb);
    return String(a.id || a._id || "").localeCompare(
      String(b.id || b._id || ""),
    );
  });

  const validation = { errors: [], warnings: [] };
  const explainability = { consideredTreaties: [], notes: [] };

  const grossExposure = sumInsured;

  // Track allocations in rupees
  const allocations = [];

  // --- Phase 1: QUOTA_SHARE on gross exposure ---
  const quotaTreaties = ordered.filter(
    (t) => t.treatyType === TREATY_TYPE.QUOTA_SHARE,
  );
  let quotaCededTotal = 0;

  for (const t of quotaTreaties) {
    const desired = percentOf(grossExposure, Number(t.sharePercentage || 0)); // rupees
    const cap = isNumber(Number(t.treatyLimit)) ? Number(t.treatyLimit) : 0;

    // If treatyLimit is 0, treat as "no capacity" (explicit). If you want "unlimited", set large number.
    const allocated = cap > 0 ? Math.min(desired, cap) : 0;

    if (allocated < desired && cap > 0) {
      validation.warnings.push(ALLOCATION_VALIDATION.TREATY_LIMIT_EXCEEDED);
    }

    if (allocated > 0) {
      allocations.push({
        reinsurerId: t.reinsurerId,
        treatyId: t.id || t._id,
        allocatedAmount: round(allocated, 2),
        allocatedPercentage: round((allocated / grossExposure) * 100, 4),
        basis: "GROSS_QUOTA",
      });
      quotaCededTotal += allocated;
      explainability.consideredTreaties.push({
        treatyId: t.id || t._id,
        treatyType: t.treatyType,
        sharePercentage: t.sharePercentage,
        treatyLimit: t.treatyLimit,
        applied: true,
        appliedAmount: round(allocated, 2),
        note:
          cap > 0 && allocated < desired
            ? "Capped by treatyLimit"
            : "Applied quota share",
      });
    } else {
      explainability.consideredTreaties.push({
        treatyId: t.id || t._id,
        treatyType: t.treatyType,
        sharePercentage: t.sharePercentage,
        treatyLimit: t.treatyLimit,
        applied: false,
        appliedAmount: 0,
        note:
          cap === 0
            ? "No capacity (treatyLimit=0)"
            : "Calculated allocation is 0",
      });
    }
  }

  // Remaining gross after quota cession (still gross basis for surplus band)
  const grossRemainingAfterQuota = Math.max(0, grossExposure - quotaCededTotal);

  // --- Phase 2: SURPLUS on band above retention ---
  // Retention used = max(policyRetention, treaty.retentionLimit) for safety/guardrail
  const surplusTreaties = ordered.filter(
    (t) => t.treatyType === TREATY_TYPE.SURPLUS,
  );

  // The cession band is computed on remaining exposure after quota to avoid double-ceding.
  // (Different companies may apply surplus before quota; this is configurable by treaty priority/strategy.
  // For demo, this produces clean, explainable output.)
  let remainingBand = Math.max(0, grossRemainingAfterQuota - policyRetention);

  if (remainingBand === 0 && surplusTreaties.length > 0) {
    explainability.notes.push(
      "No surplus band available after retention; surplus treaties not applied.",
    );
  }

  let surplusCededTotal = 0;

  for (const t of surplusTreaties) {
    if (remainingBand <= 0) {
      explainability.consideredTreaties.push({
        treatyId: t.id || t._id,
        treatyType: t.treatyType,
        sharePercentage: t.sharePercentage,
        treatyLimit: t.treatyLimit,
        applied: false,
        appliedAmount: 0,
        note: "No remaining surplus band to cede",
      });
      continue;
    }

    const treatyRetention = isNumber(Number(t.retentionLimit))
      ? Number(t.retentionLimit)
      : 0;
    const effectiveRetention = Math.max(policyRetention, treatyRetention);

    // Recompute band under this treaty’s retention guardrail
    const treatyBand = Math.max(
      0,
      grossRemainingAfterQuota - effectiveRetention,
    );
    const bandAvailable = Math.min(remainingBand, treatyBand);

    const desired = percentOf(bandAvailable, Number(t.sharePercentage || 0));
    const cap = isNumber(Number(t.treatyLimit)) ? Number(t.treatyLimit) : 0;
    const allocated = cap > 0 ? Math.min(desired, cap) : 0;

    if (allocated < desired && cap > 0) {
      validation.warnings.push(ALLOCATION_VALIDATION.TREATY_LIMIT_EXCEEDED);
    }

    if (allocated > 0) {
      allocations.push({
        reinsurerId: t.reinsurerId,
        treatyId: t.id || t._id,
        allocatedAmount: round(allocated, 2),
        allocatedPercentage: round((allocated / grossExposure) * 100, 4),
        basis: "SURPLUS_BAND",
      });

      surplusCededTotal += allocated;
      remainingBand = Math.max(0, remainingBand - allocated);

      explainability.consideredTreaties.push({
        treatyId: t.id || t._id,
        treatyType: t.treatyType,
        sharePercentage: t.sharePercentage,
        treatyLimit: t.treatyLimit,
        retentionLimit: t.retentionLimit,
        applied: true,
        appliedAmount: round(allocated, 2),
        note:
          cap > 0 && allocated < desired
            ? "Capped by treatyLimit"
            : "Applied surplus share on band",
      });
    } else {
      explainability.consideredTreaties.push({
        treatyId: t.id || t._id,
        treatyType: t.treatyType,
        sharePercentage: t.sharePercentage,
        treatyLimit: t.treatyLimit,
        retentionLimit: t.retentionLimit,
        applied: false,
        appliedAmount: 0,
        note:
          cap === 0
            ? "No capacity (treatyLimit=0)"
            : "Calculated allocation is 0",
      });
    }
  }

  if (allocations.length === 0) {
    validation.warnings.push(ALLOCATION_VALIDATION.NO_APPLICABLE_TREATY);
    explainability.notes.push(
      "No allocations created. Policy exposure is fully retained.",
    );
  }

  // Totals
  const reinsuredExposureTotalRaw = allocations.reduce(
    (acc, a) => acc + Number(a.allocatedAmount || 0),
    0,
  );
  let reinsuredExposureTotal = round(reinsuredExposureTotalRaw, 2);
  let retainedAmount = round(
    Math.max(0, grossExposure - reinsuredExposureTotal),
    2,
  );

  const amounts = allocations.map((a) => Number(a.allocatedAmount || 0));
  const reconciled = reconcileAllocations(
    round(grossExposure - retainedAmount, 2),
    amounts,
  );

  if (reconciled.length === allocations.length) {
    for (let i = 0; i < allocations.length; i++) {
      allocations[i].allocatedAmount = round(reconciled[i], 2);
      allocations[i].allocatedPercentage =
        grossExposure > 0 ? round((reconciled[i] / grossExposure) * 100, 4) : 0;
      if (allocations[i].allocatedAmount < 0) {
        validation.errors.push(ALLOCATION_VALIDATION.NEGATIVE_ALLOCATION);
      }
    }
    reinsuredExposureTotal = round(
      allocations.reduce((acc, a) => acc + Number(a.allocatedAmount || 0), 0),
      2,
    );
    retainedAmount = round(
      Math.max(0, grossExposure - reinsuredExposureTotal),
      2,
    );
  }

  // Final guardrails
  if (reinsuredExposureTotal - grossExposure > 0.01) {
    validation.errors.push(ALLOCATION_VALIDATION.SHARE_SUM_EXCEEDS_100);
  }

  return {
    grossExposure: round(grossExposure, 2),
    retainedAmount,
    reinsuredExposureTotal,
    allocations,
    validation: {
      errors: Array.from(new Set(validation.errors)),
      warnings: Array.from(new Set(validation.warnings)),
    },
    explainability: {
      ...explainability,
      notes: Array.from(new Set(explainability.notes)),
    },
  };
}

module.exports = {
  calculateReinsuranceAllocation,
};
