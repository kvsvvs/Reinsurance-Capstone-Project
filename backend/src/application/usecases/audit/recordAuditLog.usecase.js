// src/application/usecases/audit/recordAuditLog.usecase.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");
const {
  AUDIT_ENTITY_TYPES,
  AUDIT_ACTIONS,
} = require("../../../config/constants");


module.exports = async function recordAuditLogUsecase({
  entityType,
  entityId,
  action,
  oldValue = null,
  newValue = null,
  actor,
  requestContext = {},
} = {}) {
  if (!actor?.id)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "actor.id is required",
    });

  if (!AUDIT_ENTITY_TYPES.includes(entityType)) {
    throw new ValidationError({
      code: "INVALID_ENTITY_TYPE",
      message: `entityType must be one of: ${AUDIT_ENTITY_TYPES.join(", ")}`,
      details: { entityType },
    });
  }
  if (!entityId)
    throw new ValidationError({
      code: "ENTITY_ID_REQUIRED",
      message: "entityId is required",
    });

  if (!AUDIT_ACTIONS.includes(action)) {
    throw new ValidationError({
      code: "INVALID_ACTION",
      message: `action must be one of: ${AUDIT_ACTIONS.join(", ")}`,
      details: { action },
    });
  }

  const log = await AuditLogRepository.record({
    requestId: requestContext.requestId,
    entityType,
    entityId,
    action,
    oldValue,
    newValue,
    performedBy: actor.id,
    performedAt: new Date(),
    ipAddress: requestContext.ipAddress || null,
    userAgent: requestContext.userAgent || null,
  });

  return { auditLog: log };
};
