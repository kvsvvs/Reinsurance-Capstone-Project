// src/application/usecases/policies/approvePolicy.usecase.js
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
  calculateReinsuranceAllocation,
} = require("../../../domain/calculators/reinsuranceAllocation.calculator");

const { POLICY_STATUS } = require("../../../shared/constants/policy");
const {
  ALLOCATION_VALIDATION,
} = require("../../../shared/constants/reinsurance");

module.exports = async function approvePolicyUsecase({
  policyId,
  actor,
  requestContext = {},
  allocationAsOf = null, // optional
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

    policyWorkflow.assertCanApprove(policy.status);
    policyWorkflow.assertTransition(policy.status, POLICY_STATUS.ACTIVE);

    // Fetch applicable treaties (status/effective/lob already handled here)
    const treaties = await TreatyRepository.findApplicableForPolicy(
      {
        lineOfBusiness: policy.lineOfBusiness,
        asOf: allocationAsOf || policy.effectiveFrom,
        status: "ACTIVE",
      },
      { session },
    );

    // Calculate allocation (allow inactive policy=false => it requires ACTIVE; so we pass allowInactivePolicy:true for pre-activation)
    const allocation = calculateReinsuranceAllocation({
      policy: { ...policy.toObject?.(), status: POLICY_STATUS.ACTIVE }, // treat as ACTIVE for calc
      treaties,
      options: {
        asOf: allocationAsOf || policy.effectiveFrom,
        allowInactivePolicy: true,
      },
    });

    if (allocation.validation?.errors?.length) {
      throw new ConflictError({
        code: "ALLOCATION_VALIDATION_FAILED",
        message:
          "Reinsurance allocation validation failed. Policy cannot be approved.",
        details: {
          errors: allocation.validation.errors,
          warnings: allocation.validation.warnings,
        },
      });
    }

    const updatedPolicy = await PolicyRepository.updateById(
      policyId,
      { status: POLICY_STATUS.ACTIVE, approvedBy: actor.id },
      { actorId: actor.id, session },
    );

    const snapshot = await RiskAllocationRepository.upsertSnapshot(
      {
        policyId: updatedPolicy.id,
        endorsementVersion: updatedPolicy.endorsementVersion || 0,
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
        action: "APPROVE",
        oldValue: {
          status: policy.status,
          approvedBy: policy.approvedBy || null,
        },
        newValue: {
          status: updatedPolicy.status,
          approvedBy: updatedPolicy.approvedBy || actor.id,
        },
        performedBy: actor.id,
        performedAt: new Date(),
        ipAddress: requestContext.ipAddress || null,
        userAgent: requestContext.userAgent || null,
      },
      { session },
    );

    if (snapshot.validation?.warnings?.length) {
      await AuditLogRepository.record(
        {
          requestId: requestContext.requestId,
          entityType: "POLICY",
          entityId: updatedPolicy.id,
          action: "UPDATE",
          oldValue: null,
          newValue: {
            note: "Allocation warnings at approval",
            warnings: snapshot.validation.warnings,
          },
          performedBy: actor.id,
          performedAt: new Date(),
          ipAddress: requestContext.ipAddress || null,
          userAgent: requestContext.userAgent || null,
        },
        { session },
      );
    }

    await session.commitTransaction();
    session.endSession();

    return { policy: updatedPolicy, allocation: snapshot };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
