// src/application/usecases/dashboard/getReinsurerDistribution.usecase.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");
const RiskAllocation = require("../../../infrastructure/db/models/RiskAllocation.model");
const Reinsurer = require("../../../infrastructure/db/models/Reinsurer.model");

module.exports = async function getReinsurerDistributionUsecase({
  asOf = null,
  includeDeleted = false,
  includeInactiveReinsurers = false,
} = {}) {
  let asOfDate = null;
  if (asOf) {
    asOfDate = new Date(asOf);
    if (!Number.isFinite(asOfDate.getTime())) {
      throw new ValidationError({
        code: "INVALID_DATE",
        message: "asOf must be a valid date",
      });
    }
  }

  const match = {
    ...(includeDeleted ? {} : { isDeleted: false }),
    ...(asOfDate ? { calculatedAt: { $lte: asOfDate } } : {}),
  };

  // Aggregate allocations
  const rows = await RiskAllocation.aggregate([
    { $match: match },
    { $unwind: "$allocations" },
    {
      $group: {
        _id: "$allocations.reinsurerId",
        cededExposure: { $sum: "$allocations.allocatedAmount" },
        allocationCount: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        reinsurerId: "$_id",
        cededExposure: 1,
        allocationCount: 1,
      },
    },
    { $sort: { cededExposure: -1 } },
  ]);

  const totalCeded = rows.reduce(
    (acc, r) => acc + Number(r.cededExposure || 0),
    0,
  );

  // Enrich with reinsurer master data
  const ids = rows.map((r) => r.reinsurerId).filter(Boolean);
  const reinsurers = await Reinsurer.find({
    _id: { $in: ids },
    ...(includeDeleted ? {} : { isDeleted: false }),
    ...(includeInactiveReinsurers ? {} : { status: "ACTIVE" }),
  }).select("name code rating country status");

  const byId = new Map(reinsurers.map((r) => [String(r._id), r]));

  const items = rows.map((r) => {
    const master = byId.get(String(r.reinsurerId));
    const ceded = Number(r.cededExposure || 0);
    return {
      reinsurerId: r.reinsurerId,
      reinsurer: master
        ? {
            id: master.id,
            name: master.name,
            code: master.code,
            rating: master.rating,
            country: master.country,
            status: master.status,
          }
        : null,
      cededExposure: ceded,
      percentageOfCeded:
        totalCeded > 0 ? Number(((ceded / totalCeded) * 100).toFixed(2)) : 0,
      allocationCount: Number(r.allocationCount || 0),
    };
  });

  return {
    items,
    totals: {
      totalCededExposure: totalCeded,
      reinsurerCount: items.length,
    },
    meta: {
      asOf: asOfDate ? asOfDate.toISOString() : null,
      includeDeleted: Boolean(includeDeleted),
      includeInactiveReinsurers: Boolean(includeInactiveReinsurers),
    },
  };
};
