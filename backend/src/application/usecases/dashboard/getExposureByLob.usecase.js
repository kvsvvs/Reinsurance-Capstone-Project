// src/application/usecases/dashboard/getExposureByLob.usecase.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");
const Policy = require("../../../infrastructure/db/models/Policy.model");
const { LINE_OF_BUSINESS_VALUES } = require("../../../shared/constants/policy");

module.exports = async function getExposureByLobUsecase({
  status = "ACTIVE",
  asOf = null,
  includeDeleted = false,
} = {}) {
  if (status && typeof status !== "string") {
    throw new ValidationError({
      code: "INVALID_STATUS",
      message: "status must be a string",
    });
  }

  const match = {
    ...(includeDeleted ? {} : { isDeleted: false }),
    ...(status ? { status } : {}),
  };

  if (asOf) {
    const d = new Date(asOf);
    if (!Number.isFinite(d.getTime())) {
      throw new ValidationError({
        code: "INVALID_DATE",
        message: "asOf must be a valid date",
      });
    }
    // Policy active on date: effectiveFrom <= asOf <= effectiveTo
    match.effectiveFrom = { $lte: d };
    match.effectiveTo = { $gte: d };
  }

  const rows = await Policy.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$lineOfBusiness",
        policyCount: { $sum: 1 },
        grossExposure: { $sum: "$sumInsured" },
        premiumTotal: { $sum: "$premium" },
      },
    },
    {
      $project: {
        _id: 0,
        lineOfBusiness: "$_id",
        policyCount: 1,
        grossExposure: 1,
        premiumTotal: 1,
      },
    },
    { $sort: { lineOfBusiness: 1 } },
  ]);

  // Ensure all LOBs appear (enterprise dashboard UX)
  const byLob = new Map(rows.map((r) => [r.lineOfBusiness, r]));
  const output = LINE_OF_BUSINESS_VALUES.map((lob) => {
    const r = byLob.get(lob);
    return {
      lineOfBusiness: lob,
      policyCount: r?.policyCount ?? 0,
      grossExposure: Number(r?.grossExposure ?? 0),
      premiumTotal: Number(r?.premiumTotal ?? 0),
    };
  });

  const totals = output.reduce(
    (acc, r) => {
      acc.policyCount += r.policyCount;
      acc.grossExposure += r.grossExposure;
      acc.premiumTotal += r.premiumTotal;
      return acc;
    },
    { policyCount: 0, grossExposure: 0, premiumTotal: 0 },
  );

  return {
    items: output,
    totals,
    meta: {
      status,
      asOf: asOf ? new Date(asOf).toISOString() : null,
      includeDeleted: Boolean(includeDeleted),
    },
  };
};
