// src/services/claimsService.js
"use strict";

import { http } from "./apiClient";

/**
 * Claims module:
 * POST /claims
 * POST /claims/:claimId/review   { remarks? }
 * POST /claims/:claimId/approve  { approvedAmount, remarks? }
 * POST /claims/:claimId/reject   { reason? }
 * POST /claims/:claimId/settle   { remarks? }
 * GET  /claims/:claimId
 *
 * NOTE: Claims list endpoint wasn’t explicitly provided in your snippet.
 * If backend has GET /claims, add later.
 */

export const claimsService = {
  async create(payload) {
    // { policyId, claimAmount, incidentDate, reportedDate, remarks? }
    return await http.post("/claims", payload);
  },

  async review(claimId, { remarks } = {}) {
    return await http.post(`/claims/${encodeURIComponent(claimId)}/review`, {
      remarks,
    });
  },

  async approve(claimId, { approvedAmount, remarks } = {}) {
    return await http.post(`/claims/${encodeURIComponent(claimId)}/approve`, {
      approvedAmount,
      remarks,
    });
  },

  async reject(claimId, { reason } = {}) {
    return await http.post(`/claims/${encodeURIComponent(claimId)}/reject`, {
      reason,
    });
  },

  async settle(claimId, { remarks } = {}) {
    return await http.post(`/claims/${encodeURIComponent(claimId)}/settle`, {
      remarks,
    });
  },

  async getById(claimId) {
    return await http.get(`/claims/${encodeURIComponent(claimId)}`);
  },

  // Optional if backend exists
  async list(params) {
    return await http.get("/claims", { params });
  },
};
