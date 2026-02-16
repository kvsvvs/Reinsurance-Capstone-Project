// src/application/usecases/policies/endorsePolicy.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");
const ConflictError = require("../../../shared/errors/ConflictError");

const PolicyRepository = require("../../../infrastructure/db/repositories/PolicyRepository");
const TreatyRepository = require("../../../infrastructure/db/repositories/TreatyRepository");
const RiskAllocationRepository = require("../../../infrastructure/db/repositories/RiskAllocationRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const policyWorkflow = require("../../../domain/rules/policyWorkflow.rules");
const {
  calculatePolicyExposure,
} = require("../../../domain/calculators/exposure.calculator");
const {
  calculateReinsuranceAllocation,
} = require("../../../domain/calculators/reinsuranceAllocation.calculator");

const { POLICY_STATUS } = require("../../../shared/constants/policy");

module.exports = async function endorsePolicyUsecase({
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

    policyWorkflow.assertCanEndorse(policy.status);

    // Allowed fields for endorsement patch (demo safe list)
    const allowedFields = new Set([
      "sumInsured",
      "premium",
      "retentionLimit",
      "riskCategory",
      "effectiveTo",
    ]);
    const update = {};
    for (const [k, v] of Object.entries(patch)) {
      if (allowedFields.has(k)) update[k] = v;
    }
    if (Object.keys(update).length === 0) {
      throw new ValidationError({
        code: "NO_ALLOWED_FIELDS",
        message: "No endorsable fields provided",
      });
    }

    // Increment endorsement version first (locks unique allocation snapshots)
    const bumped = await PolicyRepository.incrementEndorsementVersion(
      policyId,
      { actorId: actor.id, session },
    );
    if (!bumped)
      throw new ConflictError({
        code: "ENDORSE_FAILED",
        message: "Failed to endorse policy",
      });

    // Recalculate exposure if sumInsured changed
    if (Object.prototype.hasOwnProperty.call(update, "sumInsured")) {
      const sumInsured = Number(update.sumInsured);
      if (!Number.isFinite(sumInsured) || sumInsured <= 0) {
        throw new ValidationError({
          code: "INVALID_SUM_INSURED",
          message: "sumInsured must be positive",
        });
      }
      const exposure = calculatePolicyExposure({ policy: { sumInsured } });
      update.exposureAmount = exposure.grossExposure;
    }

    // Apply update on the now-bumped policy
    const updatedPolicy = await PolicyRepository.updateById(policyId, update, {
      actorId: actor.id,
      session,
    });

    // Recalculate allocation snapshot for the new endorsement version
    const treaties = await TreatyRepository.findApplicableForPolicy(
      {
        lineOfBusiness: updatedPolicy.lineOfBusiness,
        asOf: updatedPolicy.effectiveFrom,
        status: "ACTIVE",
      },
      { session },
    );

    const allocation = calculateReinsuranceAllocation({
      policy: updatedPolicy.toObject?.() || updatedPolicy,
      treaties,
      options: { asOf: updatedPolicy.effectiveFrom, allowInactivePolicy: true },
    });

    if (allocation.validation?.errors?.length) {
      throw new ConflictError({
        code: "ALLOCATION_VALIDATION_FAILED",
        message: "Reinsurance allocation validation failed for endorsement",
        details: {
          errors: allocation.validation.errors,
          warnings: allocation.validation.warnings,
        },
      });
    }

    const snapshot = await RiskAllocationRepository.upsertSnapshot(
      {
        policyId: updatedPolicy.id,
        endorsementVersion: updatedPolicy.endorsementVersion,
        snapshot: {
          policyId: updatedPolicy.id,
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
        entityId: updatedPolicy.id,
        action: "UPDATE",
        oldValue: {
          endorsementVersion: policy.endorsementVersion,
          sumInsured: policy.sumInsured,
          premium: policy.premium,
          retentionLimit: policy.retentionLimit,
        },
        newValue: {
          endorsementVersion: updatedPolicy.endorsementVersion,
          sumInsured: updatedPolicy.sumInsured,
          premium: updatedPolicy.premium,
          retentionLimit: updatedPolicy.retentionLimit,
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

    return { policy: updatedPolicy, allocation: snapshot };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
