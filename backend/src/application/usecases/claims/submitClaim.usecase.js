// src/application/usecases/claims/submitClaim.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");

const PolicyRepository = require("../../../infrastructure/db/repositories/PolicyRepository");
const ClaimRepository = require("../../../infrastructure/db/repositories/ClaimRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const { generateClaimNumber } = require("../../services/claimNumber.service");
const {
  checkPolicyActiveForClaim,
  checkClaimAmountAgainstCoverage,
} = require("../../../domain/rules/coverage.rules");
const { evaluateFraudSignals } = require("../../../domain/rules/fraud.rules");

const { CLAIM_STATUS } = require("../../../shared/constants/claims");

/**
 * Usecase: Submit Claim
 * - validates policy coverage
 * - basic coverage financial checks
 * - rule-based fraud signals
 * - creates claim in SUBMITTED status
 * - audit logs creation
 *
 * @param {Object} params
 * @param {string} params.policyId
 * @param {number} params.claimAmount
 * @param {string|Date} params.incidentDate
 * @param {string|Date} params.reportedDate
 * @param {string} [params.remarks]
 * @param {Object} params.actor - { id }
 * @param {Object} [params.requestContext] - { requestId, ipAddress, userAgent }
 */
module.exports = async function submitClaimUsecase({
  policyId,
  claimAmount,
  incidentDate,
  reportedDate,
  remarks = "",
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

  const amt = Number(claimAmount);
  if (!Number.isFinite(amt) || amt <= 0) {
    throw new ValidationError({
      code: "INVALID_CLAIM_AMOUNT",
      message: "claimAmount must be a positive number",
    });
  }

  const inc = new Date(incidentDate);
  const rep = new Date(reportedDate);
  if (!Number.isFinite(inc.getTime()))
    throw new ValidationError({
      code: "INVALID_DATE",
      message: "incidentDate invalid",
    });
  if (!Number.isFinite(rep.getTime()))
    throw new ValidationError({
      code: "INVALID_DATE",
      message: "reportedDate invalid",
    });

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const policy = await PolicyRepository.findById(policyId, { session });
    if (!policy) {
      throw new NotFoundError({
        code: "POLICY_NOT_FOUND",
        message: "Policy not found",
        details: { policyId },
      });
    }

    // Coverage checks
    const coverage = checkPolicyActiveForClaim(policy, inc);
    const financial = checkClaimAmountAgainstCoverage(policy, amt);

    // Fraud signals (simple; priorClaimsCount can be plugged later)
    const fraud = evaluateFraudSignals({
      policy,
      claim: { incidentDate: inc, reportedDate: rep, claimAmount: amt },
      priorClaimsCountLast30Days: 0,
    });

    const claimDoc = await ClaimRepository.create(
      {
        claimNumber: generateClaimNumber(),
        policyId: policy.id,
        claimAmount: amt,
        approvedAmount: 0,
        status: CLAIM_STATUS.SUBMITTED,
        incidentDate: inc,
        reportedDate: rep,
        handledBy: null,
        remarks: String(remarks || ""),
        fraudFlag: fraud.fraudFlag,
        fraudReasons: fraud.fraudReasons,
        coverageCheck: coverage,
        validation: {
          maxPayable: financial.maxPayable,
          deductible: financial.deductible ?? 0,
        },
      },
      { actorId: actor.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "CLAIM",
        entityId: claimDoc.id,
        action: "CREATE",
        oldValue: null,
        newValue: {
          claimNumber: claimDoc.claimNumber,
          policyId: claimDoc.policyId,
          claimAmount: claimDoc.claimAmount,
          status: claimDoc.status,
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
      claim: claimDoc,
      checks: { coverage, financial, fraud },
    };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
