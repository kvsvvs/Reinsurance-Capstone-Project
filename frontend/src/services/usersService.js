// src/services/usersService.js
"use strict";

import { http } from "./apiClient";

/**
 * Users module:
 * GET   /users?page&limit&status&role&q&sortBy&sortOrder
 * POST  /users
 * PATCH /users/:userId/status        { status: 'ACTIVE'|'INACTIVE' }
 * PATCH /users/:userId/permissions   { permissions: [...] }
 */

export const usersService = {
  async list(params) {
    return await http.get("/users", { params });
  },

  async create(payload) {
    // payload: { email, password, username, role, permissions }
    return await http.post("/users", payload);
  },

  async updateStatus(userId, status) {
    return await http.patch(`/users/${encodeURIComponent(userId)}/status`, {
      status,
    });
  },

  async updatePermissions(userId, permissions) {
    return await http.patch(
      `/users/${encodeURIComponent(userId)}/permissions`,
      { permissions },
    );
  },
};
