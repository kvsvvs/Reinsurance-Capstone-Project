// src/application/usecases/audit/listAuditLogs.usecase.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");
const {
  AUDIT_ENTITY_TYPES,
  AUDIT_ACTIONS,
} = require("../../../config/constants");


module.exports = async function listAuditLogsUsecase({
  page = 1,
  limit = 20,
  entityType = null,
  entityId = null,
  action = null,
  performedBy = null,
  requestId = null,
  from = null,
  to = null,
  sortOrder = "desc",
  includeDeleted = false,
} = {}) {
  const p = Number(page);
  const l = Number(limit);

  if (!Number.isInteger(p) || p < 1)
    throw new ValidationError({
      code: "INVALID_PAGE",
      message: "page must be >= 1",
    });
  if (!Number.isInteger(l) || l < 1 || l > 200)
    throw new ValidationError({
      code: "INVALID_LIMIT",
      message: "limit must be 1..200",
    });

  if (entityType && !AUDIT_ENTITY_TYPES.includes(entityType)) {
    throw new ValidationError({
      code: "INVALID_ENTITY_TYPE",
      message: `entityType must be one of: ${AUDIT_ENTITY_TYPES.join(", ")}`,
    });
  }

  if (action && !AUDIT_ACTIONS.includes(action)) {
    throw new ValidationError({
      code: "INVALID_ACTION",
      message: `action must be one of: ${AUDIT_ACTIONS.join(", ")}`,
    });
  }

  const parseDate = (v, label) => {
    if (!v) return null;
    const d = new Date(v);
    if (!Number.isFinite(d.getTime()))
      throw new ValidationError({
        code: "INVALID_DATE",
        message: `${label} must be valid`,
      });
    return d;
  };

  const fromDate = parseDate(from, "from");
  const toDate = parseDate(to, "to");
  if (fromDate && toDate && fromDate > toDate) {
    throw new ValidationError({
      code: "INVALID_RANGE",
      message: "from must be <= to",
    });
  }

  const sort = {
    performedAt: String(sortOrder).toLowerCase() === "asc" ? 1 : -1,
  };

  const result = await AuditLogRepository.list({
    page: p,
    limit: l,
    filters: {
      ...(entityType ? { entityType } : {}),
      ...(entityId ? { entityId } : {}),
      ...(action ? { action } : {}),
      ...(performedBy ? { performedBy } : {}),
      ...(requestId ? { requestId } : {}),
      ...(fromDate || toDate
        ? {
            performedAt: {
              ...(fromDate ? { $gte: fromDate } : {}),
              ...(toDate ? { $lte: toDate } : {}),
            },
          }
        : {}),
    },
    sort,
    includeDeleted,
  });

  return {
    items: result.items,
    page: result.page,
    limit: result.limit,
    total: result.total,
    totalPages: result.totalPages,
    meta: {
      entityType,
      entityId,
      action,
      performedBy,
      requestId,
      from: fromDate ? fromDate.toISOString() : null,
      to: toDate ? toDate.toISOString() : null,
      sortOrder: sort.performedAt === 1 ? "asc" : "desc",
      includeDeleted: Boolean(includeDeleted),
    },
  };
};
