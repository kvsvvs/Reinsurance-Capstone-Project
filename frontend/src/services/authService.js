// src/services/authService.js
"use strict";

import { apiPublic, http, setAuthTokens, clearAuthTokens } from "./apiClient";

/**
 * Auth endpoints:
 * POST /auth/login   { email, password } -> { user, tokens }
 * POST /auth/refresh { refreshToken }    -> { user, tokens }
 * POST /auth/logout  (Bearer) { refreshToken?, allDevices? } -> { success:true }
 */

export const authService = {
  async login({ email, password }) {
    const res = await apiPublic.post("/auth/login", { email, password });
    // unwrap envelope manually because login is public
    const body = res.data;
    if (!body?.success) {
      const e = body?.error || {};
      const err = new Error(e.message || "Login failed");
      err.code = e.code || "LOGIN_FAILED";
      err.details = e.details || {};
      err.requestId = res?.headers?.["x-request-id"];
      throw err;
    }

    const payload = body.data; // { user, tokens }
    if (payload?.tokens) setAuthTokens(payload.tokens);
    return { data: payload, requestId: res?.headers?.["x-request-id"] };
  },

  async refresh(refreshToken) {
    const res = await apiPublic.post("/auth/refresh", { refreshToken });
    const body = res.data;
    if (!body?.success) {
      const e = body?.error || {};
      const err = new Error(e.message || "Refresh failed");
      err.code = e.code || "REFRESH_FAILED";
      err.details = e.details || {};
      err.requestId = res?.headers?.["x-request-id"];
      throw err;
    }
    const payload = body.data;
    if (payload?.tokens) setAuthTokens(payload.tokens);
    return { data: payload, requestId: res?.headers?.["x-request-id"] };
  },

  async logout({ refreshToken, allDevices } = {}) {
    // Logout requires Bearer token (apiClient via http.* includes it)
    const { data, requestId } = await http.post("/auth/logout", {
      refreshToken,
      allDevices: Boolean(allDevices),
    });

    // Always clear local tokens after logout
    clearAuthTokens();
    return { data, requestId };
  },
};
