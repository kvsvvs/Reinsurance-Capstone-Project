// src/application/usecases/policies/createDraftPolicy.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const ConflictError = require("../../../shared/errors/ConflictError");

const PolicyRepository = require("../../../infrastructure/db/repositories/PolicyRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const { generatePolicyNumber } = require("../../services/policyNumber.service");
const {
  calculatePolicyExposure,
} = require("../../../domain/calculators/exposure.calculator");

const { POLICY_STATUS } = require("../../../shared/constants/policy");


module.exports = async function createDraftPolicyUsecase({
  payload,
  actor,
  requestContext = {},
} = {}) {
  if (!actor?.id)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "actor.id is required",
    });
  if (!payload || typeof payload !== "object") {
    throw new ValidationError({
      code: "PAYLOAD_REQUIRED",
      message: "payload is required",
    });
  }

  // Minimal input sanity (request validation will be stricter in controllers)
  if (!payload.insuredName)
    throw new ValidationError({
      code: "INSURED_NAME_REQUIRED",
      message: "insuredName is required",
    });
  if (!payload.insuredType)
    throw new ValidationError({
      code: "INSURED_TYPE_REQUIRED",
      message: "insuredType is required",
    });
  if (!payload.lineOfBusiness)
    throw new ValidationError({
      code: "LOB_REQUIRED",
      message: "lineOfBusiness is required",
    });

  const sumInsured = Number(payload.sumInsured);
  const premium = Number(payload.premium);

  if (!Number.isFinite(sumInsured) || sumInsured <= 0) {
    throw new ValidationError({
      code: "INVALID_SUM_INSURED",
      message: "sumInsured must be a positive number",
    });
  }
  if (!Number.isFinite(premium) || premium < 0) {
    throw new ValidationError({
      code: "INVALID_PREMIUM",
      message: "premium must be a non-negative number",
    });
  }

  const effectiveFrom = new Date(payload.effectiveFrom);
  const effectiveTo = new Date(payload.effectiveTo);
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

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Generate policy number (collision extremely unlikely; still guard)
    let policyNumber = generatePolicyNumber();
    const existing = await PolicyRepository.findByPolicyNumber(policyNumber, {
      session,
      includeDeleted: true,
    });
    if (existing) {
      // If this happens, entropy is broken; still handle gracefully.
      throw new ConflictError({
        code: "POLICY_NUMBER_COLLISION",
        message: "Generated policy number already exists, please retry",
      });
    }

    const exposure = calculatePolicyExposure({
      policy: { sumInsured },
      allocation: null,
    });

    const policy = await PolicyRepository.createDraft(
      {
        ...payload,
        policyNumber,
        sumInsured,
        premium,
        status: POLICY_STATUS.DRAFT,
        exposureAmount: exposure.grossExposure,
      },
      { actorId: actor.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "POLICY",
        entityId: policy.id,
        action: "CREATE",
        oldValue: null,
        newValue: {
          policyNumber: policy.policyNumber,
          insuredName: policy.insuredName,
          lineOfBusiness: policy.lineOfBusiness,
          sumInsured: policy.sumInsured,
          premium: policy.premium,
          status: policy.status,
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

    return { policy };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
