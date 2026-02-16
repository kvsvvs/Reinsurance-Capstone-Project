// src/application/usecases/dashboard/getClaimsRatio.usecase.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");
const Policy = require("../../../infrastructure/db/models/Policy.model");
const Claim = require("../../../infrastructure/db/models/Claim.model");
const {
  calculateClaimsRatio,
} = require("../../../domain/calculators/claimsRatio.calculator");
const { CLAIM_STATUS } = require("../../../shared/constants/claims");

module.exports = async function getClaimsRatioUsecase({
  asOf = null,
  from = null,
  to = null,
  policyStatus = "ACTIVE",
  claimStatus = CLAIM_STATUS.SETTLED,
  includeDeleted = false,
} = {}) {
  const dateOrNull = (v, label) => {
    if (!v) return null;
    const d = new Date(v);
    if (!Number.isFinite(d.getTime())) {
      throw new ValidationError({
        code: "INVALID_DATE",
        message: `${label} must be a valid date`,
      });
    }
    return d;
  };

  const asOfDate = dateOrNull(asOf, "asOf");
  const fromDate = dateOrNull(from, "from");
  const toDate = dateOrNull(to, "to");

  if (fromDate && toDate && fromDate > toDate) {
    throw new ValidationError({
      code: "INVALID_RANGE",
      message: "from must be <= to",
    });
  }

  // --- Premium aggregation ---
  const policyMatch = {
    ...(includeDeleted ? {} : { isDeleted: false }),
    ...(policyStatus ? { status: policyStatus } : {}),
  };

  if (asOfDate) {
    policyMatch.effectiveFrom = { $lte: asOfDate };
    policyMatch.effectiveTo = { $gte: asOfDate };
  } else if (fromDate || toDate) {
    // Written premium within range (simple assumption: premium booked at effectiveFrom)
    policyMatch.effectiveFrom = {};
    if (fromDate) policyMatch.effectiveFrom.$gte = fromDate;
    if (toDate) policyMatch.effectiveFrom.$lte = toDate;
  }

  const [policyAgg] = await Policy.aggregate([
    { $match: policyMatch },
    {
      $group: {
        _id: null,
        totalPremium: { $sum: "$premium" },
        policyCount: { $sum: 1 },
      },
    },
    { $project: { _id: 0, totalPremium: 1, policyCount: 1 } },
  ]);

  const totalPremium = Number(policyAgg?.totalPremium ?? 0);
  const policyCount = Number(policyAgg?.policyCount ?? 0);

  // --- Claims aggregation ---
  const claimMatch = {
    ...(includeDeleted ? {} : { isDeleted: false }),
    ...(claimStatus ? { status: claimStatus } : {}),
  };

  if (asOfDate) {
    claimMatch.reportedDate = { $lte: asOfDate };
  } else if (fromDate || toDate) {
    claimMatch.reportedDate = {};
    if (fromDate) claimMatch.reportedDate.$gte = fromDate;
    if (toDate) claimMatch.reportedDate.$lte = toDate;
  }

  const [claimAgg] = await Claim.aggregate([
    { $match: claimMatch },
    {
      $group: {
        _id: null,
        totalClaims: {
          $sum: {
            $cond: [
              { $gt: ["$approvedAmount", 0] },
              "$approvedAmount",
              "$claimAmount",
            ],
          },
        },
        claimCount: { $sum: 1 },
      },
    },
    { $project: { _id: 0, totalClaims: 1, claimCount: 1 } },
  ]);

  const totalClaims = Number(claimAgg?.totalClaims ?? 0);
  const claimCount = Number(claimAgg?.claimCount ?? 0);

  const ratio = calculateClaimsRatio({ totalClaims, totalPremium });

  return {
    data: {
      totalClaims,
      totalPremium,
      claimCount,
      policyCount,
      ...ratio, // { ratio, percent }
    },
    meta: {
      asOf: asOfDate ? asOfDate.toISOString() : null,
      from: fromDate ? fromDate.toISOString() : null,
      to: toDate ? toDate.toISOString() : null,
      claimStatus,
      policyStatus,
      includeDeleted: Boolean(includeDeleted),
    },
  };
};
