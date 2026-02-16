// src/domain/calculators/exposure.calculator.js
"use strict";

const ValidationError = require("../../shared/errors/ValidationError");
const { isNumber } = require("../../shared/utils/math");

function calculatePolicyExposure({ policy, allocation = null } = {}) {
  if (!policy) {
    throw new ValidationError({
      code: "POLICY_REQUIRED",
      message: "policy is required to calculate exposure",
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

  const grossExposure = sumInsured;

  let netRetainedExposure = grossExposure;
  if (allocation && isNumber(allocation.retainedAmount)) {
    const retained = Number(allocation.retainedAmount);
    if (retained >= 0) netRetainedExposure = retained;
  }

  const reinsuredExposure = Math.max(0, grossExposure - netRetainedExposure);

  return {
    grossExposure,
    netRetainedExposure,
    reinsuredExposure,
  };
}

function aggregateExposure({ policies = [], allocationsByPolicyId } = {}) {
  if (!Array.isArray(policies)) {
    throw new ValidationError({
      code: "INVALID_POLICIES",
      message: "policies must be an array",
    });
  }

  const getAlloc = (policy) => {
    if (!allocationsByPolicyId) return null;
    const id = policy?.id || policy?._id?.toString?.() || policy?._id;
    if (!id) return null;

    if (allocationsByPolicyId instanceof Map)
      return allocationsByPolicyId.get(String(id)) || null;
    return allocationsByPolicyId[String(id)] || null;
  };

  let grossExposureTotal = 0;
  let netRetainedExposureTotal = 0;
  let reinsuredExposureTotal = 0;

  for (const policy of policies) {
    const exposure = calculatePolicyExposure({
      policy,
      allocation: getAlloc(policy),
    });
    grossExposureTotal += exposure.grossExposure;
    netRetainedExposureTotal += exposure.netRetainedExposure;
    reinsuredExposureTotal += exposure.reinsuredExposure;
  }

  return {
    grossExposureTotal,
    netRetainedExposureTotal,
    reinsuredExposureTotal,
  };
}

module.exports = {
  calculatePolicyExposure,
  aggregateExposure,
};
