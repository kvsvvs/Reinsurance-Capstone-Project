// src/infrastructure/db/models/User.model.js
"use strict";

const {
  mongoose,
  applyBaseSchemaOptions,
  applySoftDelete,
} = require("../mongoose");
const { ROLES, ROLE_VALUES } = require("../../../shared/constants/roles");
const { PERMISSION_VALUES } = require("../../../shared/constants/permissions");

const USER_STATUS = Object.freeze({
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
});
const USER_STATUS_VALUES = Object.freeze(Object.values(USER_STATUS));

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      trim: true,
      minlength: 3,
      maxlength: 50,
      required: true,
      index: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 320,
      required: true,
      index: true,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false, // never return by default
    },

    role: {
      type: String,
      enum: ROLE_VALUES,
      required: true,
      default: ROLES.UNDERWRITER,
      index: true,
    },

    permissions: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) =>
          Array.isArray(arr) && arr.every((p) => PERMISSION_VALUES.includes(p)),
        message: "Invalid permission in permissions[]",
      },
    },

    status: {
      type: String,
      enum: USER_STATUS_VALUES,
      default: USER_STATUS.ACTIVE,
      index: true,
    },

    lastLoginAt: { type: Date, default: null },
  },
  { minimize: false },
);

// Base schema standards (timestamps + safe JSON)
applyBaseSchemaOptions(UserSchema);

// Regulatory-friendly soft delete
applySoftDelete(UserSchema);

// Uniqueness constraints
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ username: 1 }, { unique: true });

/**
 * Security: never serialize passwordHash.
 * (select:false already helps, but this is an additional safeguard)
 */
UserSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id?.toString?.() ?? ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.passwordHash;
    return ret;
  },
});

module.exports = mongoose.model("User", UserSchema);
