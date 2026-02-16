// src/services/treatiesService.js
"use strict";

import { http } from "./apiClient";

/**
 * Treaties module:
 * POST  /treaties
 * PATCH /treaties/:treatyId
 * GET   /treaties query: page,limit,status,treatyType,reinsurerId,lob,asOf,sortBy,sortOrder
 */

export const treatiesService = {
  async list(params) {
    return await http.get("/treaties", { params });
  },

  async create(payload) {
    return await http.post("/treaties", payload);
  },

  async update(treatyId, payload) {
    return await http.patch(
      `/treaties/${encodeURIComponent(treatyId)}`,
      payload,
    );
  },
};
