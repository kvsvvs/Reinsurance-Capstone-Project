// src/services/apiClient.js
"use strict";

import axios from "axios";

/**
 * Backend contract:
 * Success: { success: true, data: <payload> }
 * Error:   { success: false, error: { code, message, details? } }
 * Every response includes header: x-request-id
 *
 * Auth:
 * - Access token via Authorization: Bearer <accessToken>
 * - Refresh token passed in request body for refresh/logout
 *
 * This client:
 * - Stores tokens in-memory + localStorage (demo ok)
 * - Auto refresh on 401 (single-flight) then retries original request
 * - Normalizes errors into a single ApiError shape and attaches requestId
 * - Exposes a session-expired callback for UI (SessionExpiredModal flow)
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
const TOKENS_KEY = "ims.tokens.v1";

/** @type {{ accessToken: string, refreshToken: string } | null} */
let memTokens = null;

/** @type {(info: { reason: 'REFRESH_FAILED'|'NO_REFRESH_TOKEN'|'UNAUTHORIZED', requestId?: string }) => void} */
let onSessionExpired = null;

export function setOnSessionExpired(handler) {
  onSessionExpired = typeof handler === "function" ? handler : null;
}

export function getAuthTokens() {
  if (memTokens) return memTokens;
  const raw = localStorage.getItem(TOKENS_KEY);
  if (!raw) return null;
  try {
    memTokens = JSON.parse(raw);
    return memTokens;
  } catch {
    return null;
  }
}

export function setAuthTokens(tokens) {
  if (!tokens?.accessToken || !tokens?.refreshToken) return;
  memTokens = {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
  localStorage.setItem(TOKENS_KEY, JSON.stringify(memTokens));
}

export function clearAuthTokens() {
  memTokens = null;
  localStorage.removeItem(TOKENS_KEY);
}

/**
 * Custom error object thrown by apiClient helpers
 */
export class ApiError extends Error {
  constructor({ code, message, details, status, requestId }) {
    super(message || "Request failed");
    this.name = "ApiError";
    this.code = code || "UNKNOWN_ERROR";
    this.details = details || {};
    this.status = status;
    this.requestId = requestId;
  }
}

function getRequestIdFromAxiosError(err) {
  return err?.response?.headers?.["x-request-id"];
}

function normalizeError(err) {
  const status = err?.response?.status;
  const requestId = getRequestIdFromAxiosError(err);

  const payload = err?.response?.data;
  // Envelope error from backend
  if (
    payload &&
    typeof payload === "object" &&
    payload.success === false &&
    payload.error
  ) {
    return new ApiError({
      code: payload.error.code,
      message: payload.error.message,
      details: payload.error.details,
      status,
      requestId,
    });
  }

  // Network/other
  return new ApiError({
    code: status ? `HTTP_${status}` : "NETWORK_ERROR",
    message: err?.message || "Network error",
    details: {},
    status,
    requestId,
  });
}

function unwrapEnvelope(res) {
  const requestId = res?.headers?.["x-request-id"];
  const body = res?.data;

  if (!body || typeof body !== "object") {
    throw new ApiError({
      code: "INVALID_RESPONSE",
      message: "Invalid response from server",
      details: { body },
      status: res?.status,
      requestId,
    });
  }

  if (body.success === true) return { data: body.data, requestId };

  // backend error envelope
  if (body.success === false && body.error) {
    throw new ApiError({
      code: body.error.code,
      message: body.error.message,
      details: body.error.details,
      status: res?.status,
      requestId,
    });
  }

  throw new ApiError({
    code: "INVALID_ENVELOPE",
    message: "Invalid API envelope",
    details: { body },
    status: res?.status,
    requestId,
  });
}

export const apiPublic = axios.create({
  baseURL: BASE_URL,
  timeout: 30_000,
  headers: { "Content-Type": "application/json" },
});

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30_000,
  headers: { "Content-Type": "application/json" },
});

// Attach bearer token
apiClient.interceptors.request.use((config) => {
  const tokens = getAuthTokens();
  if (tokens?.accessToken) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  }
  return config;
});

let isRefreshing = false;
/** @type {Array<(newAccessToken: string|null) => void>} */
let refreshQueue = [];

function enqueueRefresh(cb) {
  refreshQueue.push(cb);
}

function flushQueue(tokenOrNull) {
  refreshQueue.forEach((cb) => cb(tokenOrNull));
  refreshQueue = [];
}

async function performRefresh() {
  const tokens = getAuthTokens();
  if (!tokens?.refreshToken) {
    clearAuthTokens();
    onSessionExpired?.({ reason: "NO_REFRESH_TOKEN" });
    throw new ApiError({
      code: "NO_REFRESH_TOKEN",
      message: "No refresh token available",
      details: {},
      status: 401,
    });
  }

  // Note: refresh token passed in request body
  const res = await apiPublic.post("/auth/refresh", {
    refreshToken: tokens.refreshToken,
  });
  const { data } = unwrapEnvelope(res); // data: { user, tokens }
  if (!data?.tokens?.accessToken || !data?.tokens?.refreshToken) {
    throw new ApiError({
      code: "INVALID_REFRESH_RESPONSE",
      message: "Refresh returned invalid tokens",
      details: { data },
      status: res?.status,
      requestId: res?.headers?.["x-request-id"],
    });
  }
  setAuthTokens(data.tokens);
  return data.tokens.accessToken;
}

// Auto-refresh on 401
apiClient.interceptors.response.use(
  (res) => res,
  async (err) => {
    const status = err?.response?.status;
    if (status !== 401) throw normalizeError(err);

    const originalRequest = err?.config;
    if (!originalRequest) throw normalizeError(err);

    // prevent infinite retry loops
    if (originalRequest._retry) {
      // at this point, refresh failed or still unauthorized
      const requestId = getRequestIdFromAxiosError(err);
      clearAuthTokens();
      onSessionExpired?.({ reason: "UNAUTHORIZED", requestId });
      throw normalizeError(err);
    }
    originalRequest._retry = true;

    // single-flight refresh
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        enqueueRefresh((newToken) => {
          if (!newToken) return reject(normalizeError(err));
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          resolve(apiClient(originalRequest));
        });
      });
    }

    isRefreshing = true;
    try {
      const newAccess = await performRefresh();
      flushQueue(newAccess);

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newAccess}`;
      return await apiClient(originalRequest);
    } catch (refreshErr) {
      flushQueue(null);
      const requestId =
        getRequestIdFromAxiosError(refreshErr) ||
        getRequestIdFromAxiosError(err);
      clearAuthTokens();
      onSessionExpired?.({ reason: "REFRESH_FAILED", requestId });
      throw normalizeError(refreshErr);
    } finally {
      isRefreshing = false;
    }
  },
);

/**
 * Small helper wrappers that:
 * - call axios
 * - unwrap envelope
 * - return { data, requestId }
 */
export const http = {
  async get(url, config) {
    const res = await apiClient.get(url, config);
    return unwrapEnvelope(res);
  },
  async post(url, body, config) {
    const res = await apiClient.post(url, body, config);
    return unwrapEnvelope(res);
  },
  async patch(url, body, config) {
    const res = await apiClient.patch(url, body, config);
    return unwrapEnvelope(res);
  },
  async put(url, body, config) {
    const res = await apiClient.put(url, body, config);
    return unwrapEnvelope(res);
  },
  async del(url, config) {
    const res = await apiClient.delete(url, config);
    return unwrapEnvelope(res);
  },
};
