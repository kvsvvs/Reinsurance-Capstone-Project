// src/application/usecases/claims/rejectClaim.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");

const ClaimRepository = require("../../../infrastructure/db/repositories/ClaimRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const claimWorkflow = require("../../../domain/rules/claimWorkflow.rules");

const { CLAIM_STATUS } = require("../../../shared/constants/claims");

module.exports = async function rejectClaimUsecase({
  claimId,
  reason = "",
  actor,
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

    claimWorkflow.assertCanReject(claim.status);

    const updated = await ClaimRepository.updateById(
      claimId,
      {
        status: CLAIM_STATUS.REJECTED,
        remarks: reason ? String(reason) : String(claim.remarks || ""),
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
        newValue: { status: updated.status, reason: reason || null },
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
