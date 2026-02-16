// src/application/usecases/treaties/updateTreaty.usecase.js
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

module.exports = async function updateTreatyUsecase({
  treatyId,
  patch,
  actor,
  requestContext = {},
} = {}) {
  if (!actor?.id)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "actor.id is required",
    });
  if (!treatyId)
    throw new ValidationError({
      code: "TREATY_ID_REQUIRED",
      message: "treatyId is required",
    });
  if (!patch || typeof patch !== "object")
    throw new ValidationError({
      code: "PATCH_REQUIRED",
      message: "patch is required",
    });

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const existing = await TreatyRepository.findById(treatyId, {
      session,
      includeDeleted: true,
    });
    if (!existing)
      throw new NotFoundError({
        code: "TREATY_NOT_FOUND",
        message: "Treaty not found",
        details: { treatyId },
      });

    // Determine next state
    const next = { ...(existing.toObject?.() || existing), ...patch };

    // Validate dates if changed
    const effectiveFrom = patch.effectiveFrom
      ? new Date(patch.effectiveFrom)
      : new Date(existing.effectiveFrom);
    const effectiveTo = patch.effectiveTo
      ? new Date(patch.effectiveTo)
      : new Date(existing.effectiveTo);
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

    // Validate applicableLOBs if changed
    const applicableLOBs = patch.applicableLOBs
      ? patch.applicableLOBs
      : existing.applicableLOBs;
    if (!Array.isArray(applicableLOBs) || applicableLOBs.length === 0) {
      throw new ValidationError({
        code: "LOB_REQUIRED",
        message: "applicableLOBs must contain at least one LOB",
      });
    }
    if (applicableLOBs.some((lob) => !LINE_OF_BUSINESS_VALUES.includes(lob))) {
      throw new ValidationError({
        code: "LOB_INVALID",
        message: "applicableLOBs contains invalid LOB",
      });
    }

    // Reinsurer validation if changed
    const reinsurerId = patch.reinsurerId || existing.reinsurerId;
    if (patch.reinsurerId) {
      const reinsurer = await ReinsurerRepository.findById(reinsurerId, {
        session,
        includeDeleted: true,
      });
      if (!reinsurer)
        throw new NotFoundError({
          code: "REINSURER_NOT_FOUND",
          message: "Reinsurer not found",
          details: { reinsurerId },
        });
      if (reinsurer.status !== "ACTIVE") {
        throw new ConflictError({
          code: "REINSURER_INACTIVE",
          message: "Cannot assign treaty to an INACTIVE reinsurer",
          details: { reinsurerId, status: reinsurer.status },
        });
      }
    }

    // Domain sanity
    assertTreatySanity({
      ...next,
      id: existing.id,
      effectiveFrom,
      effectiveTo,
      applicableLOBs,
      reinsurerId,
      status: next.status || existing.status,
    });

    // Enforce quota share sum <= 100 if treaty is quota share AND relevant inputs change
    const nextTreatyType = next.treatyType || existing.treatyType;
    const nextStatus = next.status || existing.status;

    const quotaRelevantChange =
      nextTreatyType === TREATY_TYPE.QUOTA_SHARE &&
      nextStatus === "ACTIVE" &&
      (Object.prototype.hasOwnProperty.call(patch, "sharePercentage") ||
        Object.prototype.hasOwnProperty.call(patch, "effectiveFrom") ||
        Object.prototype.hasOwnProperty.call(patch, "effectiveTo") ||
        Object.prototype.hasOwnProperty.call(patch, "applicableLOBs") ||
        Object.prototype.hasOwnProperty.call(patch, "status") ||
        Object.prototype.hasOwnProperty.call(patch, "treatyType"));

    if (quotaRelevantChange) {
      const overlappingQuota = await TreatyRepository.findOverlappingTreaties(
        {
          treatyType: TREATY_TYPE.QUOTA_SHARE,
          applicableLOBs,
          effectiveFrom,
          effectiveTo,
          status: "ACTIVE",
          excludeTreatyId: existing.id,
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
          sharePercentage: Number(next.sharePercentage),
        },
      ];

      assertQuotaShareTotalNotExceed100(wouldBe);
    }

    const oldValue = {
      treatyName: existing.treatyName,
      treatyType: existing.treatyType,
      reinsurerId: existing.reinsurerId,
      sharePercentage: existing.sharePercentage,
      retentionLimit: existing.retentionLimit,
      treatyLimit: existing.treatyLimit,
      applicableLOBs: existing.applicableLOBs,
      effectiveFrom: existing.effectiveFrom,
      effectiveTo: existing.effectiveTo,
      status: existing.status,
      priority: existing.priority,
    };

    const updated = await TreatyRepository.updateById(
      treatyId,
      {
        ...patch,
        effectiveFrom,
        effectiveTo,
        applicableLOBs,
        reinsurerId,
      },
      { actorId: actor.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "TREATY",
        entityId: updated.id,
        action: "UPDATE",
        oldValue,
        newValue: {
          treatyName: updated.treatyName,
          treatyType: updated.treatyType,
          reinsurerId: updated.reinsurerId,
          sharePercentage: updated.sharePercentage,
          retentionLimit: updated.retentionLimit,
          treatyLimit: updated.treatyLimit,
          applicableLOBs: updated.applicableLOBs,
          effectiveFrom: updated.effectiveFrom,
          effectiveTo: updated.effectiveTo,
          status: updated.status,
          priority: updated.priority,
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

    return { treaty: updated };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
