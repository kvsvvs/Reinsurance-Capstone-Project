// src/application/usecases/dashboard/getLossRatioTrend.usecase.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");
const Policy = require("../../../infrastructure/db/models/Policy.model");
const Claim = require("../../../infrastructure/db/models/Claim.model");
const {
  calculateClaimsRatio,
} = require("../../../domain/calculators/claimsRatio.calculator");
const { CLAIM_STATUS } = require("../../../shared/constants/claims");

module.exports = async function getLossRatioTrendUsecase({
  months = 6,
  end = null,
  includeDeleted = false,
  claimStatus = CLAIM_STATUS.SETTLED,
  policyStatus = "ACTIVE",
} = {}) {
  const m = Number(months);
  if (!Number.isInteger(m) || m < 1 || m > 36) {
    throw new ValidationError({
      code: "INVALID_MONTHS",
      message: "months must be an integer between 1 and 36",
    });
  }

  const endDate = end ? new Date(end) : new Date();
  if (!Number.isFinite(endDate.getTime())) {
    throw new ValidationError({
      code: "INVALID_DATE",
      message: "end must be a valid date",
    });
  }

  // Start date = beginning of (end month - (months-1))
  const startDate = new Date(
    Date.UTC(
      endDate.getUTCFullYear(),
      endDate.getUTCMonth() - (m - 1),
      1,
      0,
      0,
      0,
      0,
    ),
  );
  const endLimit = new Date(
    Date.UTC(
      endDate.getUTCFullYear(),
      endDate.getUTCMonth() + 1,
      1,
      0,
      0,
      0,
      0,
    ),
  ); // exclusive

  const basePolicyMatch = {
    ...(includeDeleted ? {} : { isDeleted: false }),
    ...(policyStatus ? { status: policyStatus } : {}),
    effectiveFrom: { $gte: startDate, $lt: endLimit },
  };

  const baseClaimMatch = {
    ...(includeDeleted ? {} : { isDeleted: false }),
    ...(claimStatus ? { status: claimStatus } : {}),
    reportedDate: { $gte: startDate, $lt: endLimit },
  };

  // Policies by month (written premium)
  const premiumByMonth = await Policy.aggregate([
    { $match: basePolicyMatch },
    {
      $group: {
        _id: {
          y: { $year: { date: "$effectiveFrom", timezone: "UTC" } },
          m: { $month: { date: "$effectiveFrom", timezone: "UTC" } },
        },
        premium: { $sum: "$premium" },
        policyCount: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        y: "$_id.y",
        m: "$_id.m",
        premium: 1,
        policyCount: 1,
      },
    },
  ]);

  // Claims by month (reported)
  const claimsByMonth = await Claim.aggregate([
    { $match: baseClaimMatch },
    {
      $group: {
        _id: {
          y: { $year: { date: "$reportedDate", timezone: "UTC" } },
          m: { $month: { date: "$reportedDate", timezone: "UTC" } },
        },
        claims: {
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
    {
      $project: {
        _id: 0,
        y: "$_id.y",
        m: "$_id.m",
        claims: 1,
        claimCount: 1,
      },
    },
  ]);

  const key = (y, mo) => `${y}-${String(mo).padStart(2, "0")}`;
  const premiumMap = new Map(premiumByMonth.map((r) => [key(r.y, r.m), r]));
  const claimsMap = new Map(claimsByMonth.map((r) => [key(r.y, r.m), r]));

  // Build full series (including months with 0 values)
  const items = [];
  for (let i = 0; i < m; i++) {
    const d = new Date(
      Date.UTC(
        startDate.getUTCFullYear(),
        startDate.getUTCMonth() + i,
        1,
        0,
        0,
        0,
        0,
      ),
    );
    const y = d.getUTCFullYear();
    const mo = d.getUTCMonth() + 1;

    const k = key(y, mo);
    const p = premiumMap.get(k);
    const c = claimsMap.get(k);

    const totalPremium = Number(p?.premium ?? 0);
    const totalClaims = Number(c?.claims ?? 0);

    const ratio = calculateClaimsRatio({ totalClaims, totalPremium });

    items.push({
      period: k, // YYYY-MM
      year: y,
      month: mo,
      totalPremium,
      totalClaims,
      policyCount: Number(p?.policyCount ?? 0),
      claimCount: Number(c?.claimCount ?? 0),
      ...ratio, // { ratio, percent }
    });
  }

  return {
    items,
    meta: {
      months: m,
      start: startDate.toISOString(),
      endExclusive: endLimit.toISOString(),
      claimStatus,
      policyStatus,
      includeDeleted: Boolean(includeDeleted),
      assumptions: {
        premium: "written on policy.effectiveFrom month",
        claims:
          "counted on claim.reportedDate month (SETTLED claims, approvedAmount preferred)",
      },
    },
  };
};
