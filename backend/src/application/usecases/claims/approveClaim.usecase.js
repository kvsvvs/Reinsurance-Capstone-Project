// src/application/usecases/claims/approveClaim.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");
const ConflictError = require("../../../shared/errors/ConflictError");

const ClaimRepository = require("../../../infrastructure/db/repositories/ClaimRepository");
const PolicyRepository = require("../../../infrastructure/db/repositories/PolicyRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const claimWorkflow = require("../../../domain/rules/claimWorkflow.rules");
const {
  checkPolicyActiveForClaim,
  checkClaimAmountAgainstCoverage,
} = require("../../../domain/rules/coverage.rules");

const { CLAIM_STATUS } = require("../../../shared/constants/claims");

module.exports = async function approveClaimUsecase({
  claimId,
  approvedAmount,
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

  const amt = Number(approvedAmount);
  if (!Number.isFinite(amt) || amt <= 0) {
    throw new ValidationError({
      code: "INVALID_APPROVED_AMOUNT",
      message: "approvedAmount must be a positive number",
    });
  }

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

    claimWorkflow.assertCanApprove(claim.status);

    const policy = await PolicyRepository.findById(claim.policyId, { session });
    if (!policy)
      throw new NotFoundError({
        code: "POLICY_NOT_FOUND",
        message: "Policy not found",
        details: { policyId: claim.policyId },
      });

    // Re-check coverage before approval
    const coverage = checkPolicyActiveForClaim(policy, claim.incidentDate);
    if (!coverage.passed) {
      throw new ConflictError({
        code: "COVERAGE_FAILED",
        message: `Claim cannot be approved: ${coverage.reason}`,
        details: { claimId, policyId: policy.id },
      });
    }

    const financial = checkClaimAmountAgainstCoverage(
      policy,
      claim.claimAmount,
    );
    const maxPayable = Number(financial.maxPayable || 0);

    if (amt > maxPayable) {
      throw new ValidationError({
        code: "APPROVED_EXCEEDS_MAX_PAYABLE",
        message: "approvedAmount exceeds max payable",
        details: { approvedAmount: amt, maxPayable },
      });
    }

    const updated = await ClaimRepository.updateById(
      claimId,
      {
        status: CLAIM_STATUS.APPROVED,
        approvedAmount: amt,
        handledBy: claim.handledBy || actor.id,
        remarks: String(remarks || claim.remarks || ""),
        coverageCheck: coverage,
        validation: {
          ...claim.validation,
          maxPayable,
        },
      },
      { actorId: actor.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "CLAIM",
        entityId: updated.id,
        action: "APPROVE",
        oldValue: {
          status: claim.status,
          approvedAmount: claim.approvedAmount,
        },
        newValue: {
          status: updated.status,
          approvedAmount: updated.approvedAmount,
        },
        performedBy: actor.id,
        performedAt: new Date(),
        ipAddress: requestContext.ipAddress || null,
        userAgent: requestContext.userAgent || null,
      },
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    return { claim: updated };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
