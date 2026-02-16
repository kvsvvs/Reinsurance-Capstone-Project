// src/infrastructure/db/repositories/ReinsurerRepository.js
"use strict";

const Reinsurer = require("../models/Reinsurer.model");
const { toObjectId } = require("../../../shared/utils/objectId");

class ReinsurerRepository {
  static async create(payload, { actorId, session } = {}) {
    const doc = await Reinsurer.create(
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

    return Reinsurer.findOne(q)
      .session(session || null)
      .exec();
  }

  static async findByCode(code, { includeDeleted = false, session } = {}) {
    if (!code) return null;
    const q = { code: String(code).trim().toUpperCase() };
    if (!includeDeleted) q.isDeleted = false;

    return Reinsurer.findOne(q)
      .session(session || null)
      .exec();
  }

  static async list(
    {
      status,
      rating,
      country,
      search,
      page = 1,
      limit = 20,
      sort = "name",
      includeDeleted = false,
    } = {},
    { session } = {},
  ) {
    const q = {};
    if (!includeDeleted) q.isDeleted = false;
    if (status) q.status = status;
    if (rating) q.rating = rating;
    if (country) q.country = { $regex: String(country).trim(), $options: "i" };

    if (search) {
      const s = String(search).trim();
      q.$or = [
        { name: { $regex: s, $options: "i" } },
        { code: { $regex: s, $options: "i" } },
      ];
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (safePage - 1) * safeLimit;

    const [items, total] = await Promise.all([
      Reinsurer.find(q)
        .sort(sort)
        .skip(skip)
        .limit(safeLimit)
        .session(session || null)
        .exec(),
      Reinsurer.countDocuments(q)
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

    return Reinsurer.findOneAndUpdate(q, update, {
      new: true,
      runValidators,
      session: session || null,
    }).exec();
  }

  static async softDeleteById(id, { actorId, session } = {}) {
    const _id = toObjectId(id);
    if (!_id) return null;

    return Reinsurer.findOneAndUpdate(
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

module.exports = ReinsurerRepository;
