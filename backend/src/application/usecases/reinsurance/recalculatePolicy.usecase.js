// src/application/usecases/reinsurance/recalculatePolicy.usecase.js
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

module.exports = async function recalculatePolicyUsecase({
  policyId,
  actor,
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

    const basisDate = asOfDate || policy.effectiveFrom;

    const treaties = await TreatyRepository.findApplicableForPolicy(
      {
        lineOfBusiness: policy.lineOfBusiness,
        asOf: basisDate,
        status: "ACTIVE",
      },
      { session },
    );

    const allocation = calculateReinsuranceAllocation({
      policy: policy.toObject?.() || policy,
      treaties,
      options: { asOf: basisDate, allowInactivePolicy: true },
    });

    if (allocation.validation?.errors?.length) {
      throw new ConflictError({
        code: "ALLOCATION_VALIDATION_FAILED",
        message: "Allocation failed validation; policy allocation not updated",
        details: {
          errors: allocation.validation.errors,
          warnings: allocation.validation.warnings,
        },
      });
    }

    const oldSnapshot = await RiskAllocationRepository.findByPolicy(policy.id, {
      endorsementVersion: policy.endorsementVersion || 0,
      session,
    });

    const snapshot = await RiskAllocationRepository.upsertSnapshot(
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
        oldValue: oldSnapshot
          ? {
              retainedAmount: oldSnapshot.retainedAmount,
              reinsuredExposureTotal: oldSnapshot.reinsuredExposureTotal,
              allocationsCount: oldSnapshot.allocations?.length || 0,
            }
          : null,
        newValue: {
          note: "Policy allocation recalculated",
          retainedAmount: snapshot.retainedAmount,
          reinsuredExposureTotal: snapshot.reinsuredExposureTotal,
          allocationsCount: snapshot.allocations?.length || 0,
          warnings: snapshot.validation?.warnings || [],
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

    return {
      policyId: policy.id,
      endorsementVersion: policy.endorsementVersion || 0,
      snapshot,
      meta: {
        asOf: basisDate ? new Date(basisDate).toISOString() : null,
        treatyCount: treaties.length,
      },
    };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
