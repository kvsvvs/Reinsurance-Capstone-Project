// src/infrastructure/db/models/Reinsurer.model.js
"use strict";

const {
  mongoose,
  applyBaseSchemaOptions,
  applySoftDelete,
} = require("../mongoose");
const { REINSURER_RATING } = require("../../../config/constants"); // Alternatively: shared/constants/reinsurance if you prefer
// If you want to avoid config/constants.js, replace with:
// const { REINSURER_RATING } = require('../../../shared/constants/reinsurance'); (and add ratings there)

const REINSURER_RATING_VALUES = Object.freeze(Object.values(REINSURER_RATING));

const REINSURER_STATUS = Object.freeze({
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
});
const REINSURER_STATUS_VALUES = Object.freeze(Object.values(REINSURER_STATUS));

const ReinsurerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 200,
      required: true,
      index: true,
    },

    code: {
      type: String,
      trim: true,
      uppercase: true,
      minlength: 2,
      maxlength: 20,
      required: true,
      index: true,
    },

    country: {
      type: String,
      trim: true,
      maxlength: 100,
      required: true,
      index: true,
    },

    rating: {
      type: String,
      enum: REINSURER_RATING_VALUES,
      required: true,
      index: true,
    },

    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 320,
      required: true,
    },

    status: {
      type: String,
      enum: REINSURER_STATUS_VALUES,
      default: REINSURER_STATUS.ACTIVE,
      index: true,
    },
  },
  { minimize: false },
);

applyBaseSchemaOptions(ReinsurerSchema);
applySoftDelete(ReinsurerSchema);

ReinsurerSchema.index({ code: 1 }, { unique: true });
ReinsurerSchema.index({ name: 1, country: 1 });

module.exports = mongoose.model("Reinsurer", ReinsurerSchema);
