// src/application/usecases/policies/updateDraftPolicy.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");
const ConflictError = require("../../../shared/errors/ConflictError");

const PolicyRepository = require("../../../infrastructure/db/repositories/PolicyRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const {
  calculatePolicyExposure,
} = require("../../../domain/calculators/exposure.calculator");
const { POLICY_STATUS } = require("../../../shared/constants/policy");

module.exports = async function updateDraftPolicyUsecase({
  policyId,
  patch,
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
  if (!patch || typeof patch !== "object")
    throw new ValidationError({
      code: "PATCH_REQUIRED",
      message: "patch is required",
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

    if (policy.status !== POLICY_STATUS.DRAFT) {
      throw new ConflictError({
        code: "POLICY_NOT_DRAFT",
        message: `Only DRAFT policies can be updated via this operation (status=${policy.status})`,
        details: { policyId, status: policy.status },
      });
    }

    const oldValue = {
      insuredName: policy.insuredName,
      sumInsured: policy.sumInsured,
      premium: policy.premium,
      retentionLimit: policy.retentionLimit,
      effectiveFrom: policy.effectiveFrom,
      effectiveTo: policy.effectiveTo,
    };

    const update = { ...patch };

    // Recalculate exposure if sumInsured changes
    if (Object.prototype.hasOwnProperty.call(update, "sumInsured")) {
      const sumInsured = Number(update.sumInsured);
      if (!Number.isFinite(sumInsured) || sumInsured <= 0) {
        throw new ValidationError({
          code: "INVALID_SUM_INSURED",
          message: "sumInsured must be a positive number",
        });
      }
      const exposure = calculatePolicyExposure({ policy: { sumInsured } });
      update.exposureAmount = exposure.grossExposure;
    }

    // Validate dates if modified
    const effectiveFrom = Object.prototype.hasOwnProperty.call(
      update,
      "effectiveFrom",
    )
      ? new Date(update.effectiveFrom)
      : new Date(policy.effectiveFrom);

    const effectiveTo = Object.prototype.hasOwnProperty.call(
      update,
      "effectiveTo",
    )
      ? new Date(update.effectiveTo)
      : new Date(policy.effectiveTo);

    if (
      !Number.isFinite(effectiveFrom.getTime()) ||
      !Number.isFinite(effectiveTo.getTime())
    ) {
      throw new ValidationError({
        code: "INVALID_DATES",
        message: "effectiveFrom/effectiveTo must be valid dates",
      });
    }
    if (effectiveFrom > effectiveTo) {
      throw new ValidationError({
        code: "INVALID_DATES",
        message: "effectiveFrom must be <= effectiveTo",
      });
    }

    const updated = await PolicyRepository.updateById(policyId, update, {
      actorId: actor.id,
      session,
    });

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "POLICY",
        entityId: updated.id,
        action: "UPDATE",
        oldValue,
        newValue: {
          insuredName: updated.insuredName,
          sumInsured: updated.sumInsured,
          premium: updated.premium,
          retentionLimit: updated.retentionLimit,
          effectiveFrom: updated.effectiveFrom,
          effectiveTo: updated.effectiveTo,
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

    return { policy: updated };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
