// src/application/usecases/claims/reviewClaim.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");

const ClaimRepository = require("../../../infrastructure/db/repositories/ClaimRepository");
const PolicyRepository = require("../../../infrastructure/db/repositories/PolicyRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const claimWorkflow = require("../../../domain/rules/claimWorkflow.rules");
const {
  checkPolicyActiveForClaim,
  checkClaimAmountAgainstCoverage,
} = require("../../../domain/rules/coverage.rules");
const { evaluateFraudSignals } = require("../../../domain/rules/fraud.rules");

const { CLAIM_STATUS } = require("../../../shared/constants/claims");

module.exports = async function reviewClaimUsecase({
  claimId,
  actor,
  remarks = "",
  requestContext = {},
} = {}) {
  if (!actor?.id)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "actor.id is required",
    });
  if (!claimId)
    throw new ValidationError({
      code: "CLAIM_ID_REQUIRED",
      message: "claimId is required",
    });

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const claim = await ClaimRepository.findById(claimId, { session });
    if (!claim)
      throw new NotFoundError({
        code: "CLAIM_NOT_FOUND",
        message: "Claim not found",
        details: { claimId },
      });

    claimWorkflow.assertCanReview(claim.status);

    const policy = await PolicyRepository.findById(claim.policyId, { session });
    if (!policy) {
      throw new NotFoundError({
        code: "POLICY_NOT_FOUND",
        message: "Policy not found for claim",
        details: { policyId: claim.policyId, claimId },
      });
    }

    const coverage = checkPolicyActiveForClaim(policy, claim.incidentDate);
    const financial = checkClaimAmountAgainstCoverage(
      policy,
      claim.claimAmount,
    );

    const fraud = evaluateFraudSignals({
      policy,
      claim,
      priorClaimsCountLast30Days: 0,
    });

    const updated = await ClaimRepository.updateById(
      claimId,
      {
        status: CLAIM_STATUS.IN_REVIEW,
        handledBy: actor.id,
        remarks: String(remarks || claim.remarks || ""),
        fraudFlag: fraud.fraudFlag,
        fraudReasons: fraud.fraudReasons,
        coverageCheck: coverage,
        validation: {
          maxPayable: financial.maxPayable,
          deductible: financial.deductible ?? 0,
        },
      },
      { actorId: actor.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "CLAIM",
        entityId: updated.id,
        action: "UPDATE",
        oldValue: { status: claim.status, handledBy: claim.handledBy },
        newValue: { status: updated.status, handledBy: updated.handledBy },
        performedBy: actor.id,
        performedAt: new Date(),
        ipAddress: requestContext.ipAddress || null,
        userAgent: requestContext.userAgent || null,
      },
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    return { claim: updated, checks: { coverage, financial, fraud } };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
