// src/infrastructure/db/repositories/TreatyRepository.js
"use strict";

const Treaty = require("../models/Treaty.model");
const { toObjectId } = require("../../../shared/utils/objectId");

class TreatyRepository {
  static async create(payload, { actorId, session } = {}) {
    const doc = await Treaty.create(
      [
        {
          ...payload,
          ...(actorId ? { createdBy: actorId, updatedBy: actorId } : {}),
        },
      ],
      session ? { session } : undefined,
    );

    return doc[0];
  }

  static async findById(id, { includeDeleted = false, session } = {}) {
    const _id = toObjectId(id);
    if (!_id) return null;

    const q = { _id };
    if (!includeDeleted) q.isDeleted = false;

    return Treaty.findOne(q)
      .session(session || null)
      .exec();
  }

  static async findOverlappingTreaties(
    {
      reinsurerId,
      treatyType,
      applicableLOBs,
      effectiveFrom,
      effectiveTo,
      status, // optional: e.g. "ACTIVE"
      excludeTreatyId, // optional: used for update flow
      includeDeleted = false,
    } = {},
    { session } = {},
  ) {
    const rid = toObjectId(reinsurerId);
    if (!rid) return [];

    const from = effectiveFrom ? new Date(effectiveFrom) : null;
    const to = effectiveTo ? new Date(effectiveTo) : null;
    if (
      !from ||
      !to ||
      !Number.isFinite(from.getTime()) ||
      !Number.isFinite(to.getTime())
    ) {
      return [];
    }

    const q = {
      reinsurerId: rid,
      treatyType: treatyType,
      effectiveFrom: { $lte: to },
      effectiveTo: { $gte: from },
    };

    if (!includeDeleted) q.isDeleted = false;

    if (status) q.status = status;

    // overlap in LOBs (any intersection)
    if (Array.isArray(applicableLOBs) && applicableLOBs.length > 0) {
      q.applicableLOBs = { $in: applicableLOBs };
    }

    if (excludeTreatyId) {
      const ex = toObjectId(excludeTreatyId);
      if (ex) q._id = { $ne: ex };
    }

    return Treaty.find(q)
      .session(session || null)
      .exec();
  }

  static async list(
    {
      status,
      treatyType,
      reinsurerId,
      lob,
      effectiveOn,
      page = 1,
      limit = 20,
      sort = "priority treatyName",
      includeDeleted = false,
    } = {},
    { session } = {},
  ) {
    const q = {};
    if (!includeDeleted) q.isDeleted = false;
    if (status) q.status = status;
    if (treatyType) q.treatyType = treatyType;

    if (reinsurerId) {
      const rid = toObjectId(reinsurerId);
      if (rid) q.reinsurerId = rid;
    }

    if (lob) q.applicableLOBs = lob;

    if (effectiveOn) {
      const d = new Date(effectiveOn);
      q.effectiveFrom = { $lte: d };
      q.effectiveTo = { $gte: d };
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (safePage - 1) * safeLimit;

    const [items, total] = await Promise.all([
      Treaty.find(q)
        .sort(sort)
        .skip(skip)
        .limit(safeLimit)
        .session(session || null)
        .exec(),
      Treaty.countDocuments(q)
        .session(session || null)
        .exec(),
    ]);

    return {
      items,
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit) || 1,
    };
  }

  static async findApplicableForPolicy(
    { lineOfBusiness, asOf, status = "ACTIVE" },
    { includeDeleted = false, session } = {},
  ) {
    const q = {
      status,
      applicableLOBs: lineOfBusiness,
    };
    if (!includeDeleted) q.isDeleted = false;

    if (asOf) {
      const d = new Date(asOf);
      q.effectiveFrom = { $lte: d };
      q.effectiveTo = { $gte: d };
    }

    return Treaty.find(q)
      .sort("priority")
      .session(session || null)
      .exec();
  }

  static async updateById(
    id,
    patch,
    { actorId, includeDeleted = false, session, runValidators = true } = {},
  ) {
    const _id = toObjectId(id);
    if (!_id) return null;

    const q = { _id };
    if (!includeDeleted) q.isDeleted = false;

    const update = { ...patch };
    if (actorId) update.updatedBy = actorId;

    return Treaty.findOneAndUpdate(q, update, {
      new: true,
      runValidators,
      session: session || null,
    }).exec();
  }

  static async softDeleteById(id, { actorId, session } = {}) {
    const _id = toObjectId(id);
    if (!_id) return null;

    return Treaty.findOneAndUpdate(
      { _id, isDeleted: false },
      {
        isDeleted: true,
        deletedAt: new Date(),
        deletedBy: actorId || null,
        ...(actorId ? { updatedBy: actorId } : {}),
      },
      { new: true, session: session || null },
    ).exec();
  }
}

module.exports = TreatyRepository;
