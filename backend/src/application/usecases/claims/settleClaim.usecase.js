// src/application/usecases/claims/settleClaim.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");
const ConflictError = require("../../../shared/errors/ConflictError");

const ClaimRepository = require("../../../infrastructure/db/repositories/ClaimRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const claimWorkflow = require("../../../domain/rules/claimWorkflow.rules");
const { CLAIM_STATUS } = require("../../../shared/constants/claims");

/**
 * Usecase: Settle claim (pay out)
 * - must be APPROVED
 * - ensures approvedAmount > 0
 */
module.exports = async function settleClaimUsecase({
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

    claimWorkflow.assertCanSettle(claim.status);

    if (
      !Number.isFinite(Number(claim.approvedAmount)) ||
      Number(claim.approvedAmount) <= 0
    ) {
      throw new ConflictError({
        code: "CLAIM_NOT_APPROVED_AMOUNT",
        message: "Claim must have a positive approvedAmount before settlement",
        details: { claimId, approvedAmount: claim.approvedAmount },
      });
    }

    const updated = await ClaimRepository.updateById(
      claimId,
      {
        status: CLAIM_STATUS.SETTLED,
        remarks: String(remarks || claim.remarks || ""),
        handledBy: claim.handledBy || actor.id,
      },
      { actorId: actor.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "CLAIM",
        entityId: updated.id,
        action: "UPDATE",
        oldValue: { status: claim.status },
        newValue: { status: updated.status },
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
