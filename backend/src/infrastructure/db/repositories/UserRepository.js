// src/infrastructure/db/repositories/UserRepository.js
"use strict";

const User = require("../models/User.model");
const { toObjectId } = require("../../../shared/utils/objectId");

class UserRepository {
  /**
   * Create a user (expects passwordHash already computed).
   */
  static async create(
    {
      username,
      email,
      passwordHash,
      role,
      permissions = [],
      status = "ACTIVE",
    },
    opts = {},
  ) {
    const doc = await User.create(
      [
        {
          username,
          email,
          passwordHash,
          role,
          permissions,
          status,
          ...(opts.actorId
            ? { createdBy: opts.actorId, updatedBy: opts.actorId }
            : {}),
        },
      ],
      opts.session ? { session: opts.session } : undefined,
    );

    // mongoose create with array returns array
    return doc[0];
  }

  static async findById(
    id,
    { includeDeleted = false, selectPasswordHash = false, session } = {},
  ) {
    const _id = toObjectId(id);
    if (!_id) return null;

    const q = { _id };
    if (!includeDeleted) q.isDeleted = false;

    let query = User.findOne(q).session(session || null);
    if (selectPasswordHash) query = query.select("+passwordHash");
    return query.exec();
  }

  static async findByEmail(
    email,
    { includeDeleted = false, selectPasswordHash = false, session } = {},
  ) {
    if (!email) return null;
    const q = { email: String(email).toLowerCase().trim() };
    if (!includeDeleted) q.isDeleted = false;

    let query = User.findOne(q).session(session || null);
    if (selectPasswordHash) query = query.select("+passwordHash");
    return query.exec();
  }

  static async list(
    {
      status,
      role,
      search,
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
    if (role) q.role = role;

    if (search) {
      const s = String(search).trim();
      q.$or = [
        { username: { $regex: s, $options: "i" } },
        { email: { $regex: s, $options: "i" } },
      ];
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (safePage - 1) * safeLimit;

    const [items, total] = await Promise.all([
      User.find(q)
        .sort(sort)
        .skip(skip)
        .limit(safeLimit)
        .session(session || null)
        .exec(),
      User.countDocuments(q)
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

    return User.findOneAndUpdate(q, update, {
      new: true,
      runValidators,
      session: session || null,
    }).exec();
  }

  static async softDeleteById(id, { actorId, session } = {}) {
    const _id = toObjectId(id);
    if (!_id) return null;

    return User.findOneAndUpdate(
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

  static async findByUsername(
    username,
    { includeDeleted = false, selectPasswordHash = false, session } = {},
  ) {
    if (!username) return null;

    const q = { username: String(username).trim() };
    if (!includeDeleted) q.isDeleted = false;

    let query = User.findOne(q).session(session || null);
    if (selectPasswordHash) query = query.select("+passwordHash");
    return query.exec();
  }
}

module.exports = UserRepository;
