// src/infrastructure/db/repositories/RiskAllocationRepository.js
"use strict";

const RiskAllocation = require("../models/RiskAllocation.model");
const { toObjectId } = require("../../../shared/utils/objectId");

class RiskAllocationRepository {
  static async upsertSnapshot(
    { policyId, endorsementVersion, snapshot },
    { actorId, session, runValidators = true } = {},
  ) {
    const pid = toObjectId(policyId);
    if (!pid) return null;

    const ev = Number.isInteger(endorsementVersion) ? endorsementVersion : 0;

    const update = {
      ...snapshot,
      policyId: pid,
      endorsementVersion: ev,
      calculatedAt: snapshot.calculatedAt || new Date(),
      calculatedBy: snapshot.calculatedBy || actorId || null,
      ...(actorId ? { updatedBy: actorId } : {}),
    };

    // If creating new, also set createdBy
    const setOnInsert = actorId ? { createdBy: actorId } : {};

    return RiskAllocation.findOneAndUpdate(
      { policyId: pid, endorsementVersion: ev, isDeleted: false },
      {
        $set: update,
        ...(Object.keys(setOnInsert).length
          ? { $setOnInsert: setOnInsert }
          : {}),
      },
      {
        new: true,
        upsert: true,
        runValidators,
        session: session || null,
      },
    ).exec();
  }

  static async findByPolicy(
    policyId,
    { endorsementVersion, includeDeleted = false, session } = {},
  ) {
    const pid = toObjectId(policyId);
    if (!pid) return null;

    const q = { policyId: pid };
    if (!includeDeleted) q.isDeleted = false;
    if (Number.isInteger(endorsementVersion))
      q.endorsementVersion = endorsementVersion;

    return RiskAllocation.findOne(q)
      .sort("-calculatedAt")
      .session(session || null)
      .exec();
  }

  static async listByPolicy(
    policyId,
    { includeDeleted = false, session } = {},
  ) {
    const pid = toObjectId(policyId);
    if (!pid) return [];

    const q = { policyId: pid };
    if (!includeDeleted) q.isDeleted = false;

    return RiskAllocation.find(q)
      .sort("-calculatedAt")
      .session(session || null)
      .exec();
  }

  static async softDeleteById(id, { actorId, session } = {}) {
    const _id = toObjectId(id);
    if (!_id) return null;

    return RiskAllocation.findOneAndUpdate(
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

module.exports = RiskAllocationRepository;
