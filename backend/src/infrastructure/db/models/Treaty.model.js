// src/infrastructure/db/models/Treaty.model.js
"use strict";

const {
  mongoose,
  applyBaseSchemaOptions,
  applySoftDelete,
  applyActorFields,
} = require("../mongoose");
const {
  TREATY_TYPE_VALUES,
  TREATY_STATUS_VALUES,
} = require("../../../shared/constants/reinsurance");
const { LINE_OF_BUSINESS_VALUES } = require("../../../shared/constants/policy");

/**
 * Treaty model (reinsurance agreement).
 * Notes:
 * - priority enables deterministic ordering in allocation engine
 * - retentionLimit + treatyLimit provide capacity constraints
 * - applicableLOBs enables filtering by line of business
 */
const TreatySchema = new mongoose.Schema(
  {
    treatyName: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 200,
      required: true,
      index: true,
    },

    treatyType: {
      type: String,
      enum: TREATY_TYPE_VALUES,
      required: true,
      index: true,
    },

    reinsurerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Reinsurer",
      required: true,
      index: true,
    },

    /**
     * For QUOTA_SHARE: sharePercentage is applied on gross exposure.
     * For SURPLUS: sharePercentage is applied on the cession band (above retention).
     */
    sharePercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    /**
     * Retention limit (per risk / per policy) applicable for surplus.
     * If you also store policy.retentionLimit, treat this as treaty override/guardrail.
     */
    retentionLimit: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    /**
     * Maximum amount this treaty can take per policy (simplified).
     * (In real systems you’d track treaty aggregate limits and remaining capacity.)
     */
    treatyLimit: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    applicableLOBs: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) =>
          Array.isArray(arr) &&
          arr.every((lob) => LINE_OF_BUSINESS_VALUES.includes(lob)),
        message: "applicableLOBs contains invalid lineOfBusiness",
      },
      index: true,
    },

    effectiveFrom: { type: Date, required: true, index: true },
    effectiveTo: { type: Date, required: true, index: true },

    status: {
      type: String,
      enum: TREATY_STATUS_VALUES,
      default: "ACTIVE",
      index: true,
    },

    /**
     * Determines deterministic ordering when multiple treaties apply.
     * Lower number = higher priority.
     */
    priority: {
      type: Number,
      default: 100,
      min: 0,
      index: true,
    },
  },
  { minimize: false },
);

applyBaseSchemaOptions(TreatySchema);
applySoftDelete(TreatySchema);
applyActorFields(TreatySchema);

TreatySchema.index({ reinsurerId: 1, treatyType: 1, status: 1, priority: 1 });
TreatySchema.index({ status: 1, effectiveFrom: 1, effectiveTo: 1 });
TreatySchema.index({ treatyName: 1 }, { unique: true });

TreatySchema.pre("validate", function preValidate() {
  if (
    this.effectiveFrom &&
    this.effectiveTo &&
    this.effectiveFrom > this.effectiveTo
  ) {
    // Proper mongoose validation error (shows as 400/ValidationError if mapped)
    this.invalidate(
      "effectiveTo",
      "effectiveFrom must be earlier than or equal to effectiveTo",
    );
  }
});

module.exports = mongoose.model("Treaty", TreatySchema);
