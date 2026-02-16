// src/services/reinsuranceService.js
"use strict";

import { http } from "./apiClient";

/**
 * Reinsurance module:
 * POST /reinsurance/policies/:policyId/calculate   { persist?: boolean, asOf?: date }
 * POST /reinsurance/policies/:policyId/recalculate { asOf?: date }
 * GET  /reinsurance/policies/:policyId/allocation?endorsementVersion=
 * GET  /reinsurance/reinsurers/exposure?reinsurerId=&asOf=
 */

export const reinsuranceService = {
  async calculate(policyId, { persist, asOf } = {}) {
    return await http.post(
      `/reinsurance/policies/${encodeURIComponent(policyId)}/calculate`,
      { persist, asOf },
    );
  },

  async recalculate(policyId, { asOf } = {}) {
    return await http.post(
      `/reinsurance/policies/${encodeURIComponent(policyId)}/recalculate`,
      { asOf },
    );
  },

  async getAllocation(policyId, { endorsementVersion } = {}) {
    const params = {};
    if (endorsementVersion != null)
      params.endorsementVersion = endorsementVersion;
    return await http.get(
      `/reinsurance/policies/${encodeURIComponent(policyId)}/allocation`,
      { params },
    );
  },

  async getReinsurerExposure({ reinsurerId, asOf } = {}) {
    const params = {};
    if (reinsurerId) params.reinsurerId = reinsurerId;
    if (asOf) params.asOf = asOf;
    return await http.get("/reinsurance/reinsurers/exposure", { params });
  },

  // ✅ Aliases to match hook expectations (no breaking changes)
  async calculatePolicyAllocation(policyId, payload) {
    return await this.calculate(policyId, payload);
  },

  async recalculatePolicy(policyId, payload) {
    return await this.recalculate(policyId, payload);
  },

  async getPolicyAllocation(policyId, params) {
    return await this.getAllocation(policyId, params);
  },
};
