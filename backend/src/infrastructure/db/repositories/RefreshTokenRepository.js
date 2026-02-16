// src/infrastructure/db/repositories/RefreshTokenRepository.js
"use strict";

const RefreshToken = require("../models/RefreshToken.model");
const { toObjectId } = require("../../../shared/utils/objectId");

class RefreshTokenRepository {
  static async create(
    { userId, tokenHash, expiresAt, ipAddress, userAgent, deviceId },
    { session } = {},
  ) {
    const uid = toObjectId(userId);
    if (!uid) return null;

    const doc = await RefreshToken.create(
      [
        {
          userId: uid,
          tokenHash,
          expiresAt,
          ipAddress: ipAddress || null,
          userAgent: userAgent || null,
          deviceId: deviceId || null,
        },
      ],
      session ? { session } : undefined,
    );

    return doc[0];
  }

  static async findById(id, { session } = {}) {
    const _id = toObjectId(id);
    if (!_id) return null;
    return RefreshToken.findOne({ _id })
      .session(session || null)
      .exec();
  }

  static async findByHash(tokenHash, { session } = {}) {
    if (!tokenHash) return null;
    return RefreshToken.findOne({ tokenHash })
      .session(session || null)
      .exec();
  }

  static async listActiveByUser(userId, { session } = {}) {
    const uid = toObjectId(userId);
    if (!uid) return [];

    const now = new Date();
    return RefreshToken.find({
      userId: uid,
      revokedAt: null,
      expiresAt: { $gt: now },
    })
      .sort("-createdAt")
      .session(session || null)
      .exec();
  }

  static async revokeById(
    id,
    { reason = "revoked", replacedByTokenId = null, session } = {},
  ) {
    const _id = toObjectId(id);
    if (!_id) return null;

    const update = {
      revokedAt: new Date(),
      revokedReason: reason,
    };

    if (replacedByTokenId) {
      const rid = toObjectId(replacedByTokenId);
      update.replacedByTokenId = rid || replacedByTokenId;
    }

    return RefreshToken.findOneAndUpdate({ _id }, update, {
      new: true,
      session: session || null,
    }).exec();
  }

  static async revokeByHash(tokenHash, { reason = "revoked", session } = {}) {
    if (!tokenHash) return null;
    return RefreshToken.findOneAndUpdate(
      { tokenHash },
      { revokedAt: new Date(), revokedReason: reason },
      { new: true, session: session || null },
    ).exec();
  }

  static async revokeAllForUser(
    userId,
    { reason = "logout_all", session } = {},
  ) {
    const uid = toObjectId(userId);
    if (!uid) return { matched: 0, modified: 0 };

    const res = await RefreshToken.updateMany(
      { userId: uid, revokedAt: null },
      { revokedAt: new Date(), revokedReason: reason },
      { session: session || null },
    ).exec();

    return {
      matched: res.matchedCount ?? res.n ?? 0,
      modified: res.modifiedCount ?? res.nModified ?? 0,
    };
  }
}

module.exports = RefreshTokenRepository;
