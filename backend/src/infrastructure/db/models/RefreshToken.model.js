// src/infrastructure/db/models/RefreshToken.model.js
"use strict";

const { mongoose, applyBaseSchemaOptions } = require("../mongoose");

/**
 * Refresh token store:
 * - store ONLY hashed token value (never raw)
 * - allow rotation & revocation
 * - supports multi-device sessions
 */
const RefreshTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    /**
     * Hash of the refresh token (e.g., SHA-256 or bcrypt).
     * Keep length flexible; SHA-256 hex is 64 chars.
     */
    tokenHash: { type: String, required: true, index: true },

    /**
     * Rotation:
     * - if token A is used to mint token B, mark A as replacedByTokenId (or hash)
     */
    replacedByTokenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RefreshToken",
      default: null,
    },

    /**
     * Revocation:
     * - revoke tokens on logout or suspicious activity
     */
    revokedAt: { type: Date, default: null, index: true },
    revokedReason: { type: String, trim: true, maxlength: 200, default: "" },

    /**
     * Optional metadata for enterprise session visibility
     */
    ipAddress: { type: String, trim: true, maxlength: 64, default: null },
    userAgent: { type: String, trim: true, maxlength: 300, default: null },
    deviceId: { type: String, trim: true, maxlength: 100, default: null },

    expiresAt: { type: Date, required: true, index: true },
  },
  { minimize: false },
);

applyBaseSchemaOptions(RefreshTokenSchema);

RefreshTokenSchema.index({ userId: 1, tokenHash: 1 }, { unique: true });
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL: auto-delete after expiry

/**
 * Convenience virtual: isRevoked
 */
RefreshTokenSchema.virtual("isRevoked").get(function isRevoked() {
  return Boolean(this.revokedAt);
});

module.exports = mongoose.model("RefreshToken", RefreshTokenSchema);
