// src/infrastructure/db/models/AuditLog.model.js
"use strict";

const { mongoose, applyBaseSchemaOptions } = require("../mongoose");
const { AUDIT_ENTITY, AUDIT_ACTION } = require("../../../config/constants");
// If you prefer keeping these in shared/constants, move enums there and import from shared/constants.

/**
 * Audit log model for regulatory-grade traceability.
 * Store old/new values for key actions. Keep it minimal if payload is large.
 */
const AuditLogSchema = new mongoose.Schema(
  {
    requestId: { type: String, trim: true, maxlength: 100, index: true },

    entityType: {
      type: String,
      enum: Object.values(AUDIT_ENTITY),
      required: true,
      index: true,
    },

    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    action: {
      type: String,
      enum: Object.values(AUDIT_ACTION),
      required: true,
      index: true,
    },

    oldValue: { type: Object, default: null },
    newValue: { type: Object, default: null },

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    performedAt: {
      type: Date,
      required: true,
      default: () => new Date(),
      index: true,
    },

    ipAddress: { type: String, trim: true, maxlength: 64, default: null },
    userAgent: { type: String, trim: true, maxlength: 300, default: null },
  },
  { minimize: false },
);

applyBaseSchemaOptions(AuditLogSchema);

AuditLogSchema.index({ entityType: 1, entityId: 1, performedAt: -1 });
AuditLogSchema.index({ performedBy: 1, performedAt: -1 });

module.exports = mongoose.model("AuditLog", AuditLogSchema);
