// src/infrastructure/db/repositories/AuditLogRepository.js
"use strict";

const AuditLog = require("../models/AuditLog.model");
const { toObjectId } = require("../../../shared/utils/objectId");

class AuditLogRepository {
  static async record(
    {
      requestId,
      entityType,
      entityId,
      action,
      oldValue,
      newValue,
      performedBy,
      performedAt,
      ipAddress,
      userAgent,
    },
    { session } = {},
  ) {
    const eid = toObjectId(entityId);

    const doc = await AuditLog.create(
      [
        {
          requestId: requestId || null,
          entityType,
          entityId: eid || entityId, // allow non-objectid if needed
          action,
          oldValue: oldValue ?? null,
          newValue: newValue ?? null,
          performedBy: performedBy || null,
          performedAt: performedAt || new Date(),
          ipAddress: ipAddress || null,
          userAgent: userAgent || null,
        },
      ],
      session ? { session } : undefined,
    );

    return doc[0];
  }

  static async list(
    {
      entityType,
      entityId,
      action,
      performedBy,
      from,
      to,
      page = 1,
      limit = 25,
      sort = "-performedAt",
    } = {},
    { session } = {},
  ) {
    const q = {};
    if (entityType) q.entityType = entityType;
    if (action) q.action = action;

    if (entityId) {
      const eid = toObjectId(entityId);
      q.entityId = eid || entityId;
    }

    if (performedBy) {
      const uid = toObjectId(performedBy);
      if (uid) q.performedBy = uid;
    }

    if (from || to) {
      q.performedAt = {};
      if (from) q.performedAt.$gte = new Date(from);
      if (to) q.performedAt.$lte = new Date(to);
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 25));
    const skip = (safePage - 1) * safeLimit;

    const [items, total] = await Promise.all([
      AuditLog.find(q)
        .sort(sort)
        .skip(skip)
        .limit(safeLimit)
        .session(session || null)
        .exec(),
      AuditLog.countDocuments(q)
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
}

module.exports = AuditLogRepository;
