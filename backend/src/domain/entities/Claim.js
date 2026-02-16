// src/domain/entities/Claim.js
"use strict";

const {
  CLAIM_STATUS,
  CLAIM_STATUS_VALUES,
} = require("../../shared/constants/claims");

class Claim {
  constructor(props = {}) {
    const {
      id,
      claimNumber,
      policyId,
      claimAmount,
      approvedAmount = 0,
      status = CLAIM_STATUS.SUBMITTED,
      incidentDate,
      reportedDate,
      handledBy = null,
      remarks = "",
      fraudFlag = false,
      fraudReasons = [],
      coverageCheck = { passed: true, reason: "" },
      validation = { maxPayable: 0, deductible: 0 },
      createdAt = null,
      updatedAt = null,
    } = props;

    this.id = id ?? null;
    this.claimNumber = claimNumber ?? "";
    this.policyId = policyId ?? null;

    this.claimAmount = Number(claimAmount);
    this.approvedAmount = Number(approvedAmount);

    this.status = status;

    this.incidentDate = incidentDate ? new Date(incidentDate) : null;
    this.reportedDate = reportedDate ? new Date(reportedDate) : null;

    this.handledBy = handledBy ?? null;
    this.remarks = remarks ?? "";

    this.fraudFlag = Boolean(fraudFlag);
    this.fraudReasons = Array.isArray(fraudReasons) ? fraudReasons : [];

    this.coverageCheck = {
      passed: Boolean(coverageCheck?.passed ?? true),
      reason: String(coverageCheck?.reason ?? ""),
    };

    this.validation = {
      maxPayable: Number(validation?.maxPayable ?? 0),
      deductible: Number(validation?.deductible ?? 0),
    };

    this.createdAt = createdAt ? new Date(createdAt) : null;
    this.updatedAt = updatedAt ? new Date(updatedAt) : null;

    this.assertValid();
  }

  assertValid() {
    if (!this.claimNumber || typeof this.claimNumber !== "string") {
      throw new Error("Claim.claimNumber is required");
    }
    if (!this.policyId) {
      throw new Error("Claim.policyId is required");
    }
    if (!Number.isFinite(this.claimAmount) || this.claimAmount < 0) {
      throw new Error("Claim.claimAmount must be non-negative");
    }
    if (!Number.isFinite(this.approvedAmount) || this.approvedAmount < 0) {
      throw new Error("Claim.approvedAmount must be non-negative");
    }
    if (this.approvedAmount > this.claimAmount) {
      throw new Error("Claim.approvedAmount cannot exceed claimAmount");
    }
    if (!CLAIM_STATUS_VALUES.includes(this.status)) {
      throw new Error(
        `Claim.status must be one of: ${CLAIM_STATUS_VALUES.join(", ")}`,
      );
    }
    if (!this.incidentDate || !this.reportedDate) {
      throw new Error("Claim.incidentDate and Claim.reportedDate are required");
    }
    if (this.incidentDate > this.reportedDate) {
      // Not always invalid, but generally suspicious; keep as invariant if you want.
      // For demo we enforce it to maintain clean data.
      throw new Error("Claim.incidentDate must be <= reportedDate");
    }
  }

  static fromPersistence(doc) {
    if (!doc) return null;
    return new Claim({
      id: doc.id || doc._id?.toString?.() || null,
      claimNumber: doc.claimNumber,
      policyId: doc.policyId?.toString?.() ?? doc.policyId ?? null,
      claimAmount: doc.claimAmount,
      approvedAmount: doc.approvedAmount,
      status: doc.status,
      incidentDate: doc.incidentDate,
      reportedDate: doc.reportedDate,
      handledBy: doc.handledBy?.toString?.() ?? doc.handledBy ?? null,
      remarks: doc.remarks,
      fraudFlag: doc.fraudFlag,
      fraudReasons: doc.fraudReasons,
      coverageCheck: doc.coverageCheck,
      validation: doc.validation,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }
}

module.exports = Claim;
