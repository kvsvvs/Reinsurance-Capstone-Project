// src/services/dashboardService.js
"use strict";

import { http } from "./apiClient";

/**
 * Dashboard module:
 * GET /dashboard/exposure-by-lob?status&asOf
 * GET /dashboard/claims-ratio?asOf&from&to
 * GET /dashboard/reinsurer-distribution?asOf
 * GET /dashboard/loss-ratio-trend?months&end
 */

export const dashboardService = {
  async exposureByLob({ status, asOf } = {}) {
    return await http.get("/dashboard/exposure-by-lob", {
      params: { status, asOf },
    });
  },

  async claimsRatio({ asOf, from, to } = {}) {
    return await http.get("/dashboard/claims-ratio", {
      params: { asOf, from, to },
    });
  },

  async reinsurerDistribution({ asOf } = {}) {
    return await http.get("/dashboard/reinsurer-distribution", {
      params: { asOf },
    });
  },

  async lossRatioTrend({ months, end } = {}) {
    return await http.get("/dashboard/loss-ratio-trend", {
      params: { months, end },
    });
  },
};
