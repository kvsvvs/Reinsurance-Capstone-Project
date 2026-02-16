// src/infrastructure/db/models/Policy.model.js
"use strict";

const {
  mongoose,
  applyBaseSchemaOptions,
  applySoftDelete,
  applyActorFields,
} = require("../mongoose");
const {
  POLICY_STATUS,
  POLICY_STATUS_VALUES,
  LINE_OF_BUSINESS_VALUES,
  INSURED_TYPE_VALUES,
  RISK_CATEGORY_VALUES,
} = require("../../../shared/constants/policy");

const PolicySchema = new mongoose.Schema(
  {
    policyNumber: {
      type: String,
      trim: true,
      required: true,
      index: true,
    },

    insuredName: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 200,
      required: true,
      index: true,
    },

    insuredType: {
      type: String,
      enum: INSURED_TYPE_VALUES,
      required: true,
    },

    lineOfBusiness: {
      type: String,
      enum: LINE_OF_BUSINESS_VALUES,
      required: true,
      index: true,
    },

    sumInsured: {
      type: Number,
      required: true,
      min: 0,
    },

    premium: {
      type: Number,
      required: true,
      min: 0,
    },

    /**
     * Retention limit at policy level (insurer retains up to this amount before ceding).
     * The reinsurance engine uses this for surplus logic.
     */
    retentionLimit: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    riskCategory: {
      type: String,
      enum: RISK_CATEGORY_VALUES,
      default: "MEDIUM",
      index: true,
    },

    status: {
      type: String,
      enum: POLICY_STATUS_VALUES,
      default: POLICY_STATUS.DRAFT,
      index: true,
    },

    effectiveFrom: { type: Date, required: true, index: true },
    effectiveTo: { type: Date, required: true, index: true },

    /**
     * Enterprise realism:
     * - endorsements update current record
     * - version count increments
     * - detailed history stored in audit_logs
     */
    endorsementVersion: {
      type: Number,
      default: 0,
      min: 0,
    },

    /**
     * Useful for dashboards without joining allocations:
     * grossExposure can simply be sumInsured, but we keep a field for quick queries.
     */
    exposureAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
  },
  { minimize: false },
);

applyBaseSchemaOptions(PolicySchema);
applySoftDelete(PolicySchema);
applyActorFields(PolicySchema);

// Unique policy number
PolicySchema.index({ policyNumber: 1 }, { unique: true });

// Helpful compound indexes for list screens
PolicySchema.index({ status: 1, lineOfBusiness: 1, effectiveFrom: -1 });
PolicySchema.index({ insuredName: 1, policyNumber: 1 });

PolicySchema.pre("save", function preSave() {
  if (typeof this.sumInsured === "number" && this.sumInsured >= 0) {
    this.exposureAmount = this.sumInsured;
  }
});

module.exports = mongoose.model("Policy", PolicySchema);
