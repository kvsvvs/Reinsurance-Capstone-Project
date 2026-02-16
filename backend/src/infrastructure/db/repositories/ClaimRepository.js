// src/infrastructure/db/repositories/ClaimRepository.js
"use strict";

const Claim = require("../models/Claim.model");
const { toObjectId } = require("../../../shared/utils/objectId");

class ClaimRepository {
  static async create(payload, { actorId, session } = {}) {
    const doc = await Claim.create(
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

    return Claim.findOne(q)
      .session(session || null)
      .exec();
  }

  static async findByClaimNumber(
    claimNumber,
    { includeDeleted = false, session } = {},
  ) {
    if (!claimNumber) return null;
    const q = { claimNumber: String(claimNumber).trim() };
    if (!includeDeleted) q.isDeleted = false;

    return Claim.findOne(q)
      .session(session || null)
      .exec();
  }

  static async list(
    {
      status,
      policyId,
      handledBy,
      fraudFlag,
      reportedFrom,
      reportedTo,
      page = 1,
      limit = 20,
      sort = "-reportedDate",
      includeDeleted = false,
    } = {},
    { session } = {},
  ) {
    const q = {};
    if (!includeDeleted) q.isDeleted = false;
    if (status) q.status = status;
    if (fraudFlag === true || fraudFlag === false) q.fraudFlag = fraudFlag;

    if (policyId) {
      const pid = toObjectId(policyId);
      if (pid) q.policyId = pid;
    }

    if (handledBy) {
      const hid = toObjectId(handledBy);
      if (hid) q.handledBy = hid;
    }

    if (reportedFrom || reportedTo) {
      q.reportedDate = {};
      if (reportedFrom) q.reportedDate.$gte = new Date(reportedFrom);
      if (reportedTo) q.reportedDate.$lte = new Date(reportedTo);
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (safePage - 1) * safeLimit;

    const [items, total] = await Promise.all([
      Claim.find(q)
        .sort(sort)
        .skip(skip)
        .limit(safeLimit)
        .session(session || null)
        .exec(),
      Claim.countDocuments(q)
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

    return Claim.findOneAndUpdate(q, update, {
      new: true,
      runValidators,
      session: session || null,
    }).exec();
  }

  static async softDeleteById(id, { actorId, session } = {}) {
    const _id = toObjectId(id);
    if (!_id) return null;

    return Claim.findOneAndUpdate(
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

module.exports = ClaimRepository;
