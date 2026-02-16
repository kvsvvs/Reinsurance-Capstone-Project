// src/domain/entities/Policy.js
"use strict";

const {
  POLICY_STATUS,
  POLICY_STATUS_VALUES,
  LINE_OF_BUSINESS_VALUES,
  INSURED_TYPE_VALUES,
  RISK_CATEGORY_VALUES,
} = require("../../shared/constants/policy");


class Policy {
  constructor(props = {}) {
    const {
      id,
      policyNumber,
      insuredName,
      insuredType,
      lineOfBusiness,
      sumInsured,
      premium,
      retentionLimit = 0,
      riskCategory = "MEDIUM",
      status = POLICY_STATUS.DRAFT,
      effectiveFrom,
      effectiveTo,
      endorsementVersion = 0,
      exposureAmount,
      createdBy,
      approvedBy = null,
      createdAt = null,
      updatedAt = null,
    } = props;

    this.id = id ?? null;
    this.policyNumber = policyNumber ?? "";
    this.insuredName = insuredName ?? "";
    this.insuredType = insuredType ?? null;
    this.lineOfBusiness = lineOfBusiness ?? null;
    this.sumInsured = Number(sumInsured);
    this.premium = Number(premium);
    this.retentionLimit = Number(retentionLimit);
    this.riskCategory = riskCategory;
    this.status = status;
    this.effectiveFrom = effectiveFrom ? new Date(effectiveFrom) : null;
    this.effectiveTo = effectiveTo ? new Date(effectiveTo) : null;
    this.endorsementVersion = Number.isInteger(endorsementVersion)
      ? endorsementVersion
      : 0;
    this.exposureAmount =
      typeof exposureAmount === "number" ? exposureAmount : this.sumInsured;
    this.createdBy = createdBy ?? null;
    this.approvedBy = approvedBy ?? null;
    this.createdAt = createdAt ? new Date(createdAt) : null;
    this.updatedAt = updatedAt ? new Date(updatedAt) : null;

    this.assertValid();
  }

  assertValid() {
    if (!this.policyNumber || typeof this.policyNumber !== "string") {
      throw new Error("Policy.policyNumber is required");
    }
    if (
      !this.insuredName ||
      typeof this.insuredName !== "string" ||
      this.insuredName.trim().length < 2
    ) {
      throw new Error("Policy.insuredName must be at least 2 characters");
    }
    if (!INSURED_TYPE_VALUES.includes(this.insuredType)) {
      throw new Error(
        `Policy.insuredType must be one of: ${INSURED_TYPE_VALUES.join(", ")}`,
      );
    }
    if (!LINE_OF_BUSINESS_VALUES.includes(this.lineOfBusiness)) {
      throw new Error(
        `Policy.lineOfBusiness must be one of: ${LINE_OF_BUSINESS_VALUES.join(", ")}`,
      );
    }
    if (!Number.isFinite(this.sumInsured) || this.sumInsured < 0) {
      throw new Error("Policy.sumInsured must be a non-negative number");
    }
    if (!Number.isFinite(this.premium) || this.premium < 0) {
      throw new Error("Policy.premium must be a non-negative number");
    }
    if (!Number.isFinite(this.retentionLimit) || this.retentionLimit < 0) {
      throw new Error("Policy.retentionLimit must be a non-negative number");
    }
    if (!POLICY_STATUS_VALUES.includes(this.status)) {
      throw new Error(
        `Policy.status must be one of: ${POLICY_STATUS_VALUES.join(", ")}`,
      );
    }
    if (!RISK_CATEGORY_VALUES.includes(this.riskCategory)) {
      throw new Error(
        `Policy.riskCategory must be one of: ${RISK_CATEGORY_VALUES.join(", ")}`,
      );
    }
    if (!this.effectiveFrom || !this.effectiveTo) {
      throw new Error(
        "Policy.effectiveFrom and Policy.effectiveTo are required",
      );
    }
    if (this.effectiveFrom > this.effectiveTo) {
      throw new Error("Policy.effectiveFrom must be <= effectiveTo");
    }
  }

  isActiveOn(date) {
    const d = new Date(date);
    return d >= this.effectiveFrom && d <= this.effectiveTo;
  }

  static fromPersistence(doc) {
    if (!doc) return null;
    return new Policy({
      id: doc.id || doc._id?.toString?.() || null,
      policyNumber: doc.policyNumber,
      insuredName: doc.insuredName,
      insuredType: doc.insuredType,
      lineOfBusiness: doc.lineOfBusiness,
      sumInsured: doc.sumInsured,
      premium: doc.premium,
      retentionLimit: doc.retentionLimit,
      riskCategory: doc.riskCategory,
      status: doc.status,
      effectiveFrom: doc.effectiveFrom,
      effectiveTo: doc.effectiveTo,
      endorsementVersion: doc.endorsementVersion,
      exposureAmount: doc.exposureAmount,
      createdBy: doc.createdBy?.toString?.() ?? doc.createdBy ?? null,
      approvedBy: doc.approvedBy?.toString?.() ?? doc.approvedBy ?? null,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }
}

module.exports = Policy;
