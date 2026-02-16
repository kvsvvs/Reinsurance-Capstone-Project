// src/infrastructure/db/models/RiskAllocation.model.js
"use strict";

const {
  mongoose,
  applyBaseSchemaOptions,
  applySoftDelete,
  applyActorFields,
} = require("../mongoose");

/**
 * Stores calculated reinsurance splits per policy as a snapshot.
 * This is crucial for auditability:
 * - even if treaties change later, allocation history remains traceable.
 */
const AllocationItemSchema = new mongoose.Schema(
  {
    reinsurerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Reinsurer",
      required: true,
      index: true,
    },
    treatyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Treaty",
      required: true,
      index: true,
    },
    allocatedAmount: { type: Number, required: true, min: 0 },
    allocatedPercentage: { type: Number, required: true, min: 0, max: 100 },

    // Optional: capture extra details for explainability
    basis: { type: String, trim: true, maxlength: 50, default: "GROSS" }, // e.g., GROSS, SURPLUS_BAND
  },
  { _id: false, minimize: false },
);

const RiskAllocationSchema = new mongoose.Schema(
  {
    policyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Policy",
      required: true,
      index: true,
    },

    allocations: {
      type: [AllocationItemSchema],
      default: [],
    },

    grossExposure: { type: Number, required: true, min: 0 },
    reinsuredExposureTotal: { type: Number, required: true, min: 0 },
    retainedAmount: { type: Number, required: true, min: 0 },

    /**
     * Validation / explainability:
     * - warnings do not block (e.g., no treaty available)
     * - errors typically block activation unless you allow override
     */
    validation: {
      errors: { type: [String], default: [] }, // e.g., TREATY_LIMIT_EXCEEDED
      warnings: { type: [String], default: [] },
    },

    calculatedAt: {
      type: Date,
      required: true,
      default: () => new Date(),
      index: true,
    },
    calculatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    /**
     * Optional: tie allocation to the endorsement version of the policy.
     * Helps you show a timeline in UI.
     */
    endorsementVersion: { type: Number, default: 0, min: 0 },
  },
  { minimize: false },
);

applyBaseSchemaOptions(RiskAllocationSchema);
applySoftDelete(RiskAllocationSchema);
applyActorFields(RiskAllocationSchema);

// Keep only one "current" allocation per policy per endorsement version (snapshots).
RiskAllocationSchema.index(
  { policyId: 1, endorsementVersion: 1 },
  { unique: true },
);
RiskAllocationSchema.index({ calculatedAt: -1, policyId: 1 });

// Defensive reconciliation
RiskAllocationSchema.pre("validate", function preValidate(next) {
  const gross = Number(this.grossExposure || 0);
  const ceded = Number(this.reinsuredExposureTotal || 0);
  const retained = Number(this.retainedAmount || 0);

  // Allow tiny floating differences, but we primarily use integers for amounts.
  const diff = Math.abs(gross - (ceded + retained));
  if (diff > 0.01) {
    // Not throwing hard by default to avoid breaking recalcs; log/flag instead
    this.validation = this.validation || {};
    this.validation.warnings = Array.isArray(this.validation.warnings)
      ? this.validation.warnings
      : [];
    this.validation.warnings.push("ALLOCATION_NOT_RECONCILED");
  }

  next();
});

module.exports = mongoose.model("RiskAllocation", RiskAllocationSchema);
