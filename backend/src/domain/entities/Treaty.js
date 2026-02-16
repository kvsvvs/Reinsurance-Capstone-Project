// src/domain/entities/Treaty.js
"use strict";

const {
  TREATY_TYPE_VALUES,
  TREATY_STATUS_VALUES,
} = require("../../shared/constants/reinsurance");
const { LINE_OF_BUSINESS_VALUES } = require("../../shared/constants/policy");

/**
 * Domain entity: Treaty
 * - Represents reinsurance agreements.
 * - Contains invariants that allocation relies on.
 */
class Treaty {
  constructor(props = {}) {
    const {
      id,
      treatyName,
      treatyType,
      reinsurerId,
      sharePercentage,
      retentionLimit = 0,
      treatyLimit = 0,
      applicableLOBs = [],
      effectiveFrom,
      effectiveTo,
      status = "ACTIVE",
      priority = 100,
      createdAt = null,
      updatedAt = null,
    } = props;

    this.id = id ?? null;
    this.treatyName = treatyName ?? "";
    this.treatyType = treatyType ?? null;
    this.reinsurerId = reinsurerId ?? null;
    this.sharePercentage = Number(sharePercentage);
    this.retentionLimit = Number(retentionLimit);
    this.treatyLimit = Number(treatyLimit);
    this.applicableLOBs = Array.isArray(applicableLOBs) ? applicableLOBs : [];
    this.effectiveFrom = effectiveFrom ? new Date(effectiveFrom) : null;
    this.effectiveTo = effectiveTo ? new Date(effectiveTo) : null;
    this.status = status;
    this.priority = Number.isInteger(priority) ? priority : 100;

    this.createdAt = createdAt ? new Date(createdAt) : null;
    this.updatedAt = updatedAt ? new Date(updatedAt) : null;

    this.assertValid();
  }

  assertValid() {
    if (
      !this.treatyName ||
      typeof this.treatyName !== "string" ||
      this.treatyName.trim().length < 2
    ) {
      throw new Error("Treaty.treatyName must be at least 2 characters");
    }
    if (!TREATY_TYPE_VALUES.includes(this.treatyType)) {
      throw new Error(
        `Treaty.treatyType must be one of: ${TREATY_TYPE_VALUES.join(", ")}`,
      );
    }
    if (!this.reinsurerId) {
      throw new Error("Treaty.reinsurerId is required");
    }
    if (
      !Number.isFinite(this.sharePercentage) ||
      this.sharePercentage < 0 ||
      this.sharePercentage > 100
    ) {
      throw new Error("Treaty.sharePercentage must be between 0 and 100");
    }
    if (!Number.isFinite(this.retentionLimit) || this.retentionLimit < 0) {
      throw new Error("Treaty.retentionLimit must be non-negative");
    }
    if (!Number.isFinite(this.treatyLimit) || this.treatyLimit < 0) {
      throw new Error("Treaty.treatyLimit must be non-negative");
    }
    if (
      !Array.isArray(this.applicableLOBs) ||
      this.applicableLOBs.length === 0
    ) {
      throw new Error("Treaty.applicableLOBs must contain at least one LOB");
    }
    if (
      this.applicableLOBs.some((lob) => !LINE_OF_BUSINESS_VALUES.includes(lob))
    ) {
      throw new Error("Treaty.applicableLOBs contains invalid LOB");
    }
    if (!TREATY_STATUS_VALUES.includes(this.status)) {
      throw new Error(
        `Treaty.status must be one of: ${TREATY_STATUS_VALUES.join(", ")}`,
      );
    }
    if (!this.effectiveFrom || !this.effectiveTo) {
      throw new Error(
        "Treaty.effectiveFrom and Treaty.effectiveTo are required",
      );
    }
    if (this.effectiveFrom > this.effectiveTo) {
      throw new Error("Treaty.effectiveFrom must be <= effectiveTo");
    }
    if (!Number.isInteger(this.priority) || this.priority < 0) {
      throw new Error("Treaty.priority must be a non-negative integer");
    }
  }

  isEffectiveOn(date) {
    const d = new Date(date);
    return d >= this.effectiveFrom && d <= this.effectiveTo;
  }

  appliesToLOB(lob) {
    return this.applicableLOBs.includes(lob);
  }

  static fromPersistence(doc) {
    if (!doc) return null;
    return new Treaty({
      id: doc.id || doc._id?.toString?.() || null,
      treatyName: doc.treatyName,
      treatyType: doc.treatyType,
      reinsurerId: doc.reinsurerId?.toString?.() ?? doc.reinsurerId ?? null,
      sharePercentage: doc.sharePercentage,
      retentionLimit: doc.retentionLimit,
      treatyLimit: doc.treatyLimit,
      applicableLOBs: doc.applicableLOBs,
      effectiveFrom: doc.effectiveFrom,
      effectiveTo: doc.effectiveTo,
      status: doc.status,
      priority: doc.priority,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }
}

module.exports = Treaty;
