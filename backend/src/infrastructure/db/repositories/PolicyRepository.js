// src/infrastructure/db/repositories/PolicyRepository.js
"use strict";

const Policy = require("../models/Policy.model");
const { toObjectId } = require("../../../shared/utils/objectId");

class PolicyRepository {
  static async createDraft(payload, { actorId, session } = {}) {
    const doc = await Policy.create(
      [
        {
          ...payload,
          status: payload.status || "DRAFT",
          exposureAmount: payload.exposureAmount ?? payload.sumInsured ?? 0,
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

    return Policy.findOne(q)
      .session(session || null)
      .exec();
  }

  static async findByPolicyNumber(
    policyNumber,
    { includeDeleted = false, session } = {},
  ) {
    if (!policyNumber) return null;
    const q = { policyNumber: String(policyNumber).trim() };
    if (!includeDeleted) q.isDeleted = false;

    return Policy.findOne(q)
      .session(session || null)
      .exec();
  }

  static async list(
    {
      status,
      lineOfBusiness,
      insuredName,
      policyNumber,
      effectiveFromGte,
      effectiveToLte,
      page = 1,
      limit = 20,
      sort = "-createdAt",
      includeDeleted = false,
    } = {},
    { session } = {},
  ) {
    const q = {};
    if (!includeDeleted) q.isDeleted = false;
    if (status) q.status = status;
    if (lineOfBusiness) q.lineOfBusiness = lineOfBusiness;

    if (insuredName)
      q.insuredName = { $regex: String(insuredName).trim(), $options: "i" };
    if (policyNumber)
      q.policyNumber = { $regex: String(policyNumber).trim(), $options: "i" };

    if (effectiveFromGte || effectiveToLte) {
      q.effectiveFrom = {};
      if (effectiveFromGte) q.effectiveFrom.$gte = new Date(effectiveFromGte);
      if (effectiveToLte) q.effectiveFrom.$lte = new Date(effectiveToLte);
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (safePage - 1) * safeLimit;

    const [items, total] = await Promise.all([
      Policy.find(q)
        .sort(sort)
        .skip(skip)
        .limit(safeLimit)
        .session(session || null)
        .exec(),
      Policy.countDocuments(q)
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

    return Policy.findOneAndUpdate(q, update, {
      new: true,
      runValidators,
      session: session || null,
    }).exec();
  }

  static async setStatus(id, status, { actorId, session } = {}) {
    return this.updateById(
      id,
      { status },
      { actorId, session, includeDeleted: false, runValidators: true },
    );
  }

  static async incrementEndorsementVersion(id, { actorId, session } = {}) {
    const _id = toObjectId(id);
    if (!_id) return null;

    return Policy.findOneAndUpdate(
      { _id, isDeleted: false },
      {
        $inc: { endorsementVersion: 1 },
        ...(actorId ? { updatedBy: actorId } : {}),
      },
      { new: true, session: session || null },
    ).exec();
  }

  static async softDeleteById(id, { actorId, session } = {}) {
    const _id = toObjectId(id);
    if (!_id) return null;

    return Policy.findOneAndUpdate(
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

module.exports = PolicyRepository;
