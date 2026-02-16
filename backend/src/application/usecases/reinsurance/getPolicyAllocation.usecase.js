// src/application/usecases/reinsurance/getPolicyAllocation.usecase.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");

const PolicyRepository = require("../../../infrastructure/db/repositories/PolicyRepository");
const RiskAllocationRepository = require("../../../infrastructure/db/repositories/RiskAllocationRepository");
const ReinsurerRepository = require("../../../infrastructure/db/repositories/ReinsurerRepository");

function toPlain(obj) {
  if (!obj) return null;
  if (typeof obj.toObject === "function") return obj.toObject();
  if (typeof obj.toJSON === "function") return obj.toJSON();
  // If it’s a mongoose subdoc-like object with _doc
  if (obj._doc && typeof obj._doc === "object") return obj._doc;
  return obj;
}

function pickPolicyDTO(policy) {
  const p = toPlain(policy) || {};
  return {
    id: String(p.id || p._id || ""),
    policyNumber: p.policyNumber,
    insuredName: p.insuredName,
    insuredType: p.insuredType,
    lineOfBusiness: p.lineOfBusiness,
    riskCategory: p.riskCategory,
    status: p.status,
    effectiveFrom: p.effectiveFrom,
    effectiveTo: p.effectiveTo,
    endorsementVersion: Number.isInteger(p.endorsementVersion)
      ? p.endorsementVersion
      : 0,
    sumInsured: Number(p.sumInsured || 0),
    premium: Number(p.premium || 0),
    retentionLimit: Number(p.retentionLimit || 0),
    exposureAmount: Number(p.exposureAmount ?? p.sumInsured ?? 0),
  };
}

function buildSnapshotDTO(allocation) {
  const a = toPlain(allocation) || {};

  const grossExposure = Number(a.grossExposure || 0);
  const retainedAmount = Number(a.retainedAmount || 0);
  const cededAmount =
    Number(a.reinsuredExposureTotal ?? a.cededAmount ?? 0) ||
    Math.max(0, grossExposure - retainedAmount);

  const cededPercent =
    grossExposure > 0 ? (cededAmount / grossExposure) * 100 : 0;
  const retainedPercent =
    grossExposure > 0 ? (retainedAmount / grossExposure) * 100 : 0;

  return {
    id: String(a.id || a._id || ""),
    policyId: String(a.policyId || ""),
    endorsementVersion: Number.isInteger(a.endorsementVersion)
      ? a.endorsementVersion
      : 0,

    grossExposure,
    retainedAmount,
    cededAmount,
    cededPercent: Number(cededPercent.toFixed(4)),
    retainedPercent: Number(retainedPercent.toFixed(4)),

    calculatedAt: a.calculatedAt || null,
    calculatedBy: a.calculatedBy ? String(a.calculatedBy) : null,
  };
}


module.exports = async function getPolicyAllocationUsecase({
  policyId,
  endorsementVersion = null,
  includeDeleted = false,
} = {}) {
  if (!policyId) {
    throw new ValidationError({
      code: "POLICY_ID_REQUIRED",
      message: "policyId is required",
    });
  }

  const policy = await PolicyRepository.findById(policyId, { includeDeleted });
  if (!policy) {
    throw new NotFoundError({
      code: "POLICY_NOT_FOUND",
      message: "Policy not found",
      details: { policyId },
    });
  }

  const pDTO = pickPolicyDTO(policy);

  const ev = Number.isInteger(endorsementVersion)
    ? endorsementVersion
    : pDTO.endorsementVersion || 0;

  const allocationDoc = await RiskAllocationRepository.findByPolicy(pDTO.id, {
    endorsementVersion: ev,
    includeDeleted,
  });

  if (!allocationDoc) {
    return {
      policy: pDTO,
      snapshot: null,
      allocations: [],
      validation: { errors: [], warnings: [] },
      explainability: { consideredTreaties: [], notes: [] },
      meta: {
        endorsementVersion: ev,
        message: "No allocation snapshot found for this policy/version",
      },
    };
  }

  const allocation = toPlain(allocationDoc) || {};
  const rawAllocations = Array.isArray(allocation.allocations)
    ? allocation.allocations.map(toPlain)
    : [];

  // Enrich allocations with reinsurer (best-effort)
  const reinsurerIds = Array.from(
    new Set(
      rawAllocations.map((a) => String(a?.reinsurerId || "")).filter(Boolean),
    ),
  );

  const reinsurers = await Promise.all(
    reinsurerIds.map((id) =>
      ReinsurerRepository.findById(id, { includeDeleted }),
    ),
  );

  const reinsurerMap = new Map(
    reinsurers.filter(Boolean).map((r) => {
      const rr = toPlain(r) || {};
      return [
        String(rr.id || rr._id),
        {
          id: String(rr.id || rr._id),
          name: rr.name,
          code: rr.code,
          rating: rr.rating,
          country: rr.country,
          status: rr.status,
        },
      ];
    }),
  );

  const allocationsDTO = rawAllocations.map((a) => {
    const reinsurer = reinsurerMap.get(String(a.reinsurerId)) || null;

    return {
      reinsurerId: a.reinsurerId ? String(a.reinsurerId) : null,
      treatyId: a.treatyId ? String(a.treatyId) : null,

      basis: a.basis || null,

      allocatedAmount: Number(a.allocatedAmount || 0),
      allocatedPercentage: Number(a.allocatedPercentage || 0),

      reinsurer,
      // treaty: null, // optional: add later via TreatyRepository enrichment
    };
  });

  const validationDTO = allocation.validation
    ? {
        errors: Array.isArray(allocation.validation.errors)
          ? allocation.validation.errors
          : [],
        warnings: Array.isArray(allocation.validation.warnings)
          ? allocation.validation.warnings
          : [],
      }
    : { errors: [], warnings: [] };

  const explainabilityDTO = allocation.explainability
    ? {
        consideredTreaties: Array.isArray(
          allocation.explainability.consideredTreaties,
        )
          ? allocation.explainability.consideredTreaties
          : [],
        notes: Array.isArray(allocation.explainability.notes)
          ? allocation.explainability.notes
          : [],
      }
    : { consideredTreaties: [], notes: [] };

  const snapshotDTO = buildSnapshotDTO({
    ...allocation,
    policyId: pDTO.id,
    endorsementVersion: ev,
  });

  return {
    policy: pDTO,
    snapshot: snapshotDTO,
    allocations: allocationsDTO,
    validation: validationDTO,
    explainability: explainabilityDTO,
    meta: {
      endorsementVersion: ev,
    },
  };
};
