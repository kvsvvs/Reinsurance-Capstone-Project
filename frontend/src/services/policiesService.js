// src/services/policiesService.js
"use strict";

import { http } from "./apiClient";

/**
 * Policies module:
 * POST  /policies                          create draft
 * PATCH /policies/:policyId                update draft
 * POST  /policies/:policyId/submit
 * POST  /policies/:policyId/approve        { allocationAsOf?: date }
 * POST  /policies/:policyId/reject         { reason?: string }
 * POST  /policies/:policyId/endorse        body supports only: sumInsured,premium,retentionLimit,riskCategory,effectiveTo
 * GET   /policies/:policyId                details
 *
 * NOTE: Policy list endpoint wasn’t explicitly provided in your contract snippet.
 * If backend has GET /policies, add it here later.
 */

export const policiesService = {
  async createDraft(payload) {
    return await http.post("/policies", payload);
  },

  async updateDraft(policyId, payload) {
    return await http.patch(
      `/policies/${encodeURIComponent(policyId)}`,
      payload,
    );
  },

  async submit(policyId) {
    return await http.post(
      `/policies/${encodeURIComponent(policyId)}/submit`,
      {},
    );
  },

  async approve(policyId, { allocationAsOf } = {}) {
    return await http.post(
      `/policies/${encodeURIComponent(policyId)}/approve`,
      {
        allocationAsOf,
      },
    );
  },

  async reject(policyId, { reason } = {}) {
    return await http.post(`/policies/${encodeURIComponent(policyId)}/reject`, {
      reason,
    });
  },

  async endorse(policyId, payload) {
    // payload limited by contract; frontend schema should enforce
    return await http.post(
      `/policies/${encodeURIComponent(policyId)}/endorse`,
      payload,
    );
  },

  async getById(policyId) {
    return await http.get(`/policies/${encodeURIComponent(policyId)}`);
  },

  // Optional helper (only if backend exists)
  async list(params) {
    // If your backend supports GET /policies with pagination/filters, wire it here.
    return await http.get("/policies", { params });
  },
};
