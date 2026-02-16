// src/application/usecases/policies/getPolicyDetails.usecase.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");

const PolicyRepository = require("../../../infrastructure/db/repositories/PolicyRepository");
const RiskAllocationRepository = require("../../../infrastructure/db/repositories/RiskAllocationRepository");
const TreatyRepository = require("../../../infrastructure/db/repositories/TreatyRepository");
const ReinsurerRepository = require("../../../infrastructure/db/repositories/ReinsurerRepository");


module.exports = async function getPolicyDetailsUsecase({
  policyId,
  includeDeleted = false,
} = {}) {
  if (!policyId)
    throw new ValidationError({
      code: "POLICY_ID_REQUIRED",
      message: "policyId is required",
    });

  const policy = await PolicyRepository.findById(policyId, { includeDeleted });
  if (!policy)
    throw new NotFoundError({
      code: "POLICY_NOT_FOUND",
      message: "Policy not found",
      details: { policyId },
    });

  const allocation = await RiskAllocationRepository.findByPolicy(policy.id, {
    endorsementVersion: policy.endorsementVersion,
    includeDeleted,
  });

  // Enrich allocation rows (best-effort; avoid breaking if missing masters)
  let enrichedAllocation = allocation;
  if (allocation?.allocations?.length) {
    const treatyIds = Array.from(
      new Set(
        allocation.allocations.map((a) => String(a.treatyId)).filter(Boolean),
      ),
    );
    const reinsurerIds = Array.from(
      new Set(
        allocation.allocations
          .map((a) => String(a.reinsurerId))
          .filter(Boolean),
      ),
    );

    // NOTE: We do best-effort lookups using repositories.
    // Treaties repo doesn't include "findManyByIds" yet; fetch via list with filters is heavy.
    // For demo: we keep it minimal and only enrich reinsurer (most valuable for UI).
    const reinsurers = await Promise.all(
      reinsurerIds.map((id) =>
        ReinsurerRepository.findById(id, { includeDeleted }),
      ),
    );
    const reinsurerMap = new Map(
      reinsurers.filter(Boolean).map((r) => [String(r.id), r]),
    );

    enrichedAllocation = {
      ...(allocation.toObject?.() || allocation),
      allocations: allocation.allocations.map((a) => ({
        ...a,
        reinsurer: reinsurerMap.get(String(a.reinsurerId))
          ? {
              id: reinsurerMap.get(String(a.reinsurerId)).id,
              name: reinsurerMap.get(String(a.reinsurerId)).name,
              code: reinsurerMap.get(String(a.reinsurerId)).code,
              rating: reinsurerMap.get(String(a.reinsurerId)).rating,
              country: reinsurerMap.get(String(a.reinsurerId)).country,
            }
          : null,
      })),
    };
  }

  return {
    policy,
    allocation: enrichedAllocation || null,
  };
};
