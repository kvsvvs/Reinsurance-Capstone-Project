// src/shared/utils/errors.js
"use strict";

/**
 * errors.js
 * - Normalizes errors from apiClient (ApiError) and generic errors
 * - Safe helpers for UI + logging
 */

export function isApiError(err) {
  return Boolean(
    err && typeof err === "object" && ("code" in err || "requestId" in err),
  );
}

export function getErrorMessage(err, fallback = "Something went wrong") {
  if (!err) return fallback;
  if (typeof err === "string") return err;
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "object" && err.message) return err.message;
  return fallback;
}

export function getErrorCode(err, fallback = "UNKNOWN") {
  if (!err) return fallback;
  if (typeof err === "object" && err.code) return err.code;
  return fallback;
}

export function getRequestId(err) {
  if (!err) return null;
  if (typeof err === "object" && err.requestId) return err.requestId;
  return null;
}

export function toErrorMeta(err) {
  return {
    message: getErrorMessage(err),
    code: getErrorCode(err),
    requestId: getRequestId(err),
    status: typeof err === "object" ? err.status : undefined,
    details: typeof err === "object" ? err.details : undefined,
  };
}
