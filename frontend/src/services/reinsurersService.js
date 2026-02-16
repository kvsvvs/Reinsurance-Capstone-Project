// src/services/reinsurersService.js
"use strict";

import { http } from "./apiClient";

/**
 * Reinsurers module:
 * POST /reinsurers  create (name, code, country, rating, contactEmail, status?)
 * GET  /reinsurers  query: page, limit, status, rating, q
 */

export const reinsurersService = {
  async list(params) {
    return await http.get("/reinsurers", { params });
  },

  async create(payload) {
    return await http.post("/reinsurers", payload);
  },
};
