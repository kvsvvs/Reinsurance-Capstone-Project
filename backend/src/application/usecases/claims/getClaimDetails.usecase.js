// src/application/usecases/claims/getClaimDetails.usecase.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");

const ClaimRepository = require("../../../infrastructure/db/repositories/ClaimRepository");
const PolicyRepository = require("../../../infrastructure/db/repositories/PolicyRepository");


module.exports = async function getClaimDetailsUsecase({
  claimId,
  includeDeleted = false,
} = {}) {
  if (!claimId)
    throw new ValidationError({
      code: "CLAIM_ID_REQUIRED",
      message: "claimId is required",
    });

  const claim = await ClaimRepository.findById(claimId, { includeDeleted });
  if (!claim)
    throw new NotFoundError({
      code: "CLAIM_NOT_FOUND",
      message: "Claim not found",
      details: { claimId },
    });

  const policy = await PolicyRepository.findById(claim.policyId, {
    includeDeleted,
  });

  return {
    claim,
    policy: policy
      ? {
          id: policy.id,
          policyNumber: policy.policyNumber,
          insuredName: policy.insuredName,
          lineOfBusiness: policy.lineOfBusiness,
          status: policy.status,
          sumInsured: policy.sumInsured,
          premium: policy.premium,
          effectiveFrom: policy.effectiveFrom,
          effectiveTo: policy.effectiveTo,
        }
      : null,
  };
};
