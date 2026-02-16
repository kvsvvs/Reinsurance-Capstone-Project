// src/services/auditService.js
"use strict";

import { http } from "./apiClient";

/**
 * Audit module:
 * GET /audit
 * Query:
 * page, limit, entityType, entityId, action, performedBy, requestId, from, to, sortOrder
 */

export const auditService = {
  async list(params) {
    return await http.get("/audit", { params });
  },
};
