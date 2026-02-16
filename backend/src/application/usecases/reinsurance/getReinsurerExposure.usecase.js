// src/application/usecases/reinsurance/getReinsurerExposure.usecase.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

const RiskAllocation = require("../../../infrastructure/db/models/RiskAllocation.model");
const ReinsurerRepository = require("../../../infrastructure/db/repositories/ReinsurerRepository");

module.exports = async function getReinsurerExposureUsecase({
  reinsurerId = null, // if provided, return only one
  asOf = null,
  includeDeleted = false,
  includeInactiveReinsurers = true,
} = {}) {
  const asOfDate = asOf ? new Date(asOf) : null;
  if (asOfDate && !Number.isFinite(asOfDate.getTime())) {
    throw new ValidationError({
      code: "INVALID_DATE",
      message: "asOf must be a valid date",
    });
  }

  const match = {
    ...(includeDeleted ? {} : { isDeleted: false }),
    ...(asOfDate ? { calculatedAt: { $lte: asOfDate } } : {}),
  };

  const pipeline = [
    { $match: match },
    { $unwind: "$allocations" },
    ...(reinsurerId
      ? [
          {
            $match: {
              "allocations.reinsurerId": ReinsurerRepository
                ? undefined
                : undefined,
            },
          },
        ]
      : []),
    {
      $group: {
        _id: "$allocations.reinsurerId",
        cededExposure: { $sum: "$allocations.allocatedAmount" },
        allocationCount: { $sum: 1 },
        distinctPolicies: { $addToSet: "$policyId" },
      },
    },
    {
      $project: {
        _id: 0,
        reinsurerId: "$_id",
        cededExposure: 1,
        allocationCount: 1,
        policyCount: { $size: "$distinctPolicies" },
      },
    },
    { $sort: { cededExposure: -1 } },
  ];

  // If filtering by reinsurerId, ensure ObjectId conversion inside pipeline safely:
  if (reinsurerId) {
    // We avoid importing ObjectId helper here to keep aggregation lean; allow string match fallback.
    pipeline.splice(2, 0, {
      $match: {
        "allocations.reinsurerId": require("mongoose").Types.ObjectId.isValid(
          reinsurerId,
        )
          ? new (require("mongoose").Types.ObjectId)(reinsurerId)
          : reinsurerId,
      },
    });
  }

  const rows = await RiskAllocation.aggregate(pipeline);

  const totalCeded = rows.reduce(
    (acc, r) => acc + Number(r.cededExposure || 0),
    0,
  );

  // Enrich
  const ids = rows.map((r) => r.reinsurerId).filter(Boolean);
  const masters = await Promise.all(
    ids.map((id) => ReinsurerRepository.findById(id, { includeDeleted })),
  );
  const map = new Map(masters.filter(Boolean).map((r) => [String(r.id), r]));

  const items = rows.map((r) => {
    const m = map.get(String(r.reinsurerId));
    const ceded = Number(r.cededExposure || 0);
    return {
      reinsurerId: r.reinsurerId,
      reinsurer: m
        ? {
            id: m.id,
            name: m.name,
            code: m.code,
            rating: m.rating,
            country: m.country,
            status: m.status,
          }
        : null,
      cededExposure: ceded,
      percentageOfTotalCeded:
        totalCeded > 0 ? Number(((ceded / totalCeded) * 100).toFixed(2)) : 0,
      allocationCount: Number(r.allocationCount || 0),
      policyCount: Number(r.policyCount || 0),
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
      filteredReinsurerId: reinsurerId || null,
    },
  };
};
