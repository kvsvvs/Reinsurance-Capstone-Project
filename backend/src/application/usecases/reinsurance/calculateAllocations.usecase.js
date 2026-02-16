// src/application/usecases/reinsurance/calculateAllocations.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");
const ConflictError = require("../../../shared/errors/ConflictError");

const PolicyRepository = require("../../../infrastructure/db/repositories/PolicyRepository");
const TreatyRepository = require("../../../infrastructure/db/repositories/TreatyRepository");
const RiskAllocationRepository = require("../../../infrastructure/db/repositories/RiskAllocationRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const {
  calculateReinsuranceAllocation,
} = require("../../../domain/calculators/reinsuranceAllocation.calculator");


module.exports = async function calculateAllocationsUsecase({
  policyId,
  actor,
  persist = false,
  asOf = null,
  requestContext = {},
} = {}) {
  if (!policyId)
    throw new ValidationError({
      code: "POLICY_ID_REQUIRED",
      message: "policyId is required",
    });
  if (!actor?.id)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "actor.id is required",
    });

  const asOfDate = asOf ? new Date(asOf) : null;
  if (asOfDate && !Number.isFinite(asOfDate.getTime())) {
    throw new ValidationError({
      code: "INVALID_DATE",
      message: "asOf must be a valid date",
    });
  }

  const session = persist ? await mongoose.startSession() : null;
  if (session) session.startTransaction();

  try {
    const policy = await PolicyRepository.findById(policyId, {
      session: session || undefined,
    });
    if (!policy)
      throw new NotFoundError({
        code: "POLICY_NOT_FOUND",
        message: "Policy not found",
        details: { policyId },
      });

    const basisDate = asOfDate || policy.effectiveFrom;

    const treaties = await TreatyRepository.findApplicableForPolicy(
      {
        lineOfBusiness: policy.lineOfBusiness,
        asOf: basisDate,
        status: "ACTIVE",
      },
      { session: session || undefined },
    );

    const allocation = calculateReinsuranceAllocation({
      policy: policy.toObject?.() || policy,
      treaties,
      options: { asOf: basisDate, allowInactivePolicy: true },
    });

    let snapshot = null;
    if (persist) {
      if (allocation.validation?.errors?.length) {
        throw new ConflictError({
          code: "ALLOCATION_VALIDATION_FAILED",
          message: "Allocation failed validation; cannot persist snapshot",
          details: {
            errors: allocation.validation.errors,
            warnings: allocation.validation.warnings,
          },
        });
      }

      snapshot = await RiskAllocationRepository.upsertSnapshot(
        {
          policyId: policy.id,
          endorsementVersion: policy.endorsementVersion || 0,
          snapshot: {
            policyId: policy.id,
            grossExposure: allocation.grossExposure,
            retainedAmount: allocation.retainedAmount,
            reinsuredExposureTotal: allocation.reinsuredExposureTotal,
            allocations: allocation.allocations,
            validation: allocation.validation,
            calculatedAt: new Date(),
            calculatedBy: actor.id,
          },
        },
        { actorId: actor.id, session },
      );

      await AuditLogRepository.record(
        {
          requestId: requestContext.requestId,
          entityType: "POLICY",
          entityId: policy.id,
          action: "UPDATE",
          oldValue: null,
          newValue: {
            note: "Reinsurance allocation calculated and persisted",
            endorsementVersion: policy.endorsementVersion || 0,
            warnings: allocation.validation?.warnings || [],
          },
          performedBy: actor.id,
          performedAt: new Date(),
          ipAddress: requestContext.ipAddress || null,
          userAgent: requestContext.userAgent || null,
        },
        { session },
      );
    }

    if (session) {
      await session.commitTransaction();
      session.endSession();
    }

    return {
      policyId: policy.id,
      endorsementVersion: policy.endorsementVersion || 0,
      allocation,
      snapshot,
      meta: {
        persisted: Boolean(persist),
        asOf: basisDate ? new Date(basisDate).toISOString() : null,
        treatyCount: treaties.length,
      },
    };
  } catch (err) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    throw err;
  }
};
