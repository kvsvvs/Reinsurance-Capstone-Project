// src/application/usecases/policies/submitPolicy.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");

const PolicyRepository = require("../../../infrastructure/db/repositories/PolicyRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const policyWorkflow = require("../../../domain/rules/policyWorkflow.rules");
const { POLICY_STATUS } = require("../../../shared/constants/policy");

module.exports = async function submitPolicyUsecase({
  policyId,
  actor,
  requestContext = {},
} = {}) {
  if (!actor?.id)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "actor.id is required",
    });
  if (!policyId)
    throw new ValidationError({
      code: "POLICY_ID_REQUIRED",
      message: "policyId is required",
    });

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const policy = await PolicyRepository.findById(policyId, { session });
    if (!policy)
      throw new NotFoundError({
        code: "POLICY_NOT_FOUND",
        message: "Policy not found",
        details: { policyId },
      });

    policyWorkflow.assertCanSubmit(policy.status);
    policyWorkflow.assertTransition(
      policy.status,
      POLICY_STATUS.PENDING_APPROVAL,
    );

    const updated = await PolicyRepository.updateById(
      policyId,
      { status: POLICY_STATUS.PENDING_APPROVAL },
      { actorId: actor.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "POLICY",
        entityId: updated.id,
        action: "UPDATE",
        oldValue: { status: policy.status },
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

    return { policy: updated };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
