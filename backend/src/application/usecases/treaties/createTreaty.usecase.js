// src/application/usecases/treaties/createTreaty.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");
const ConflictError = require("../../../shared/errors/ConflictError");

const TreatyRepository = require("../../../infrastructure/db/repositories/TreatyRepository");
const ReinsurerRepository = require("../../../infrastructure/db/repositories/ReinsurerRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const {
  assertTreatySanity,
  assertQuotaShareTotalNotExceed100,
} = require("../../../domain/rules/reinsurance.rules");
const { TREATY_TYPE } = require("../../../shared/constants/reinsurance");
const { LINE_OF_BUSINESS_VALUES } = require("../../../shared/constants/policy");

module.exports = async function createTreatyUsecase({
  payload,
  actor,
  requestContext = {},
} = {}) {
  if (!actor?.id)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "actor.id is required",
    });
  if (!payload || typeof payload !== "object")
    throw new ValidationError({
      code: "PAYLOAD_REQUIRED",
      message: "payload is required",
    });

  if (!payload.treatyName)
    throw new ValidationError({
      code: "TREATY_NAME_REQUIRED",
      message: "treatyName is required",
    });
  if (!payload.treatyType)
    throw new ValidationError({
      code: "TREATY_TYPE_REQUIRED",
      message: "treatyType is required",
    });
  if (!payload.reinsurerId)
    throw new ValidationError({
      code: "REINSURER_ID_REQUIRED",
      message: "reinsurerId is required",
    });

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
  if (effectiveFrom > effectiveTo)
    throw new ValidationError({
      code: "INVALID_DATES",
      message: "effectiveFrom must be <= effectiveTo",
    });

  if (
    !Array.isArray(payload.applicableLOBs) ||
    payload.applicableLOBs.length === 0
  ) {
    throw new ValidationError({
      code: "LOB_REQUIRED",
      message: "applicableLOBs must contain at least one LOB",
    });
  }
  if (
    payload.applicableLOBs.some((lob) => !LINE_OF_BUSINESS_VALUES.includes(lob))
  ) {
    throw new ValidationError({
      code: "LOB_INVALID",
      message: "applicableLOBs contains invalid LOB",
    });
  }

  // Domain treaty sanity
  assertTreatySanity({
    ...payload,
    id: "temp",
    status: payload.status || "ACTIVE",
  });

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const reinsurer = await ReinsurerRepository.findById(payload.reinsurerId, {
      session,
    });
    if (!reinsurer) {
      throw new NotFoundError({
        code: "REINSURER_NOT_FOUND",
        message: "Reinsurer not found",
        details: { reinsurerId: payload.reinsurerId },
      });
    }
    if (reinsurer.status !== "ACTIVE") {
      throw new ConflictError({
        code: "REINSURER_INACTIVE",
        message: "Cannot create treaty for an INACTIVE reinsurer",
        details: { reinsurerId: reinsurer.id, status: reinsurer.status },
      });
    }

    // If creating a QUOTA_SHARE treaty, enforce quota share sum <= 100 in overlapping scope
    if (payload.treatyType === TREATY_TYPE.QUOTA_SHARE) {
      const overlappingQuota = await TreatyRepository.findOverlappingTreaties(
        {
          treatyType: TREATY_TYPE.QUOTA_SHARE,
          applicableLOBs: payload.applicableLOBs,
          effectiveFrom,
          effectiveTo,
          status: "ACTIVE",
        },
        { session },
      );

      const wouldBe = [
        ...overlappingQuota.map((t) => ({
          treatyType: t.treatyType,
          sharePercentage: t.sharePercentage,
        })),
        {
          treatyType: TREATY_TYPE.QUOTA_SHARE,
          sharePercentage: payload.sharePercentage,
        },
      ];

      // Pure rule enforcement
      assertQuotaShareTotalNotExceed100(wouldBe);
    }

    const treaty = await TreatyRepository.create(
      {
        ...payload,
        effectiveFrom,
        effectiveTo,
        status: payload.status || "ACTIVE",
        priority: Number.isInteger(payload.priority) ? payload.priority : 100,
      },
      { actorId: actor.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "TREATY",
        entityId: treaty.id,
        action: "CREATE",
        oldValue: null,
        newValue: {
          treatyName: treaty.treatyName,
          treatyType: treaty.treatyType,
          reinsurerId: treaty.reinsurerId,
          sharePercentage: treaty.sharePercentage,
          retentionLimit: treaty.retentionLimit,
          treatyLimit: treaty.treatyLimit,
          applicableLOBs: treaty.applicableLOBs,
          effectiveFrom: treaty.effectiveFrom,
          effectiveTo: treaty.effectiveTo,
          status: treaty.status,
          priority: treaty.priority,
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

    return { treaty };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
