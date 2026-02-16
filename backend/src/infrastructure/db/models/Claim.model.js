// src/infrastructure/db/models/Claim.model.js
"use strict";

const {
  mongoose,
  applyBaseSchemaOptions,
  applySoftDelete,
  applyActorFields,
} = require("../mongoose");
const {
  CLAIM_STATUS,
  CLAIM_STATUS_VALUES,
} = require("../../../shared/constants/claims");

const ClaimSchema = new mongoose.Schema(
  {
    claimNumber: {
      type: String,
      trim: true,
      required: true,
      index: true,
    },

    policyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Policy",
      required: true,
      index: true,
    },

    claimAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    approvedAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: CLAIM_STATUS_VALUES,
      default: CLAIM_STATUS.SUBMITTED,
      index: true,
    },

    incidentDate: { type: Date, required: true, index: true },
    reportedDate: { type: Date, required: true, index: true },

    handledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    remarks: { type: String, trim: true, maxlength: 2000, default: "" },

    // Rule-based fraud flagging (simple now, pluggable later)
    fraudFlag: { type: Boolean, default: false, index: true },
    fraudReasons: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) =>
          Array.isArray(arr) &&
          arr.every((x) => typeof x === "string" && x.length <= 200),
        message: "fraudReasons must be an array of short strings",
      },
    },

    // Coverage check snapshot (why it passed/failed)
    coverageCheck: {
      passed: { type: Boolean, default: true },
      reason: { type: String, trim: true, maxlength: 500, default: "" },
    },

    // Optional: validation snapshot used during approval
    validation: {
      maxPayable: { type: Number, default: 0, min: 0 },
      deductible: { type: Number, default: 0, min: 0 },
    },
  },
  { minimize: false },
);

applyBaseSchemaOptions(ClaimSchema);
applySoftDelete(ClaimSchema);
applyActorFields(ClaimSchema);

ClaimSchema.index({ claimNumber: 1 }, { unique: true });
ClaimSchema.index({ policyId: 1, status: 1, reportedDate: -1 });

/**
 * Guardrail: approvedAmount should never exceed claimAmount.
 * (Business rules should enforce this earlier; this is a last line of defense.)
 */
ClaimSchema.pre("save", function preSave() {
  if (
    typeof this.approvedAmount === "number" &&
    typeof this.claimAmount === "number"
  ) {
    if (this.approvedAmount > this.claimAmount) {
      this.approvedAmount = this.claimAmount;
    }
  }
});

module.exports = mongoose.model("Claim", ClaimSchema);
