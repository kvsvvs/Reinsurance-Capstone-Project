// src/shared/components/ErrorState/errorState.utils.js
"use strict";

/**
 * Utilities for standardizing error handling in components/hooks.
 * Works well with ApiError thrown from src/services/apiClient.js
 */

export function isApiError(err) {
  return Boolean(
    err && typeof err === "object" && ("code" in err || "requestId" in err),
  );
}

export function getErrorMessage(err, fallback = "Something went wrong") {
  if (!err) return fallback;
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "object" && err.message) return err.message;
  return fallback;
}

export function getErrorMeta(err) {
  if (!err || typeof err !== "object") return {};
  return {
    code: err.code,
    status: err.status,
    requestId: err.requestId,
    details: err.details,
  };
}

/**
 * Example usage in React Query:
 * const { error } = useQuery(...)
 * const meta = getErrorMeta(error)
 */

export function prettyJson(value) {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    // Fallback for circular structures etc.
    return String(value);
  }
}

export function diffObjects(oldValue, newValue) {
  const diffs = [];

  const isObject = (v) => v !== null && typeof v === "object";
  const isPlainObject = (v) =>
    Object.prototype.toString.call(v) === "[object Object]";

  const safeToString = (v) => {
    if (v === null) return "null";
    if (v === undefined) return "undefined";
    if (typeof v === "string") return v;
    if (
      typeof v === "number" ||
      typeof v === "boolean" ||
      typeof v === "bigint"
    )
      return String(v);
    if (v instanceof Date) return v.toISOString();
    try {
      return JSON.stringify(v);
    } catch {
      return String(v);
    }
  };

  const walk = (a, b, path) => {
    // Same reference or strictly equal primitives
    if (a === b) return;

    // Handle arrays
    if (Array.isArray(a) || Array.isArray(b)) {
      const arrA = Array.isArray(a) ? a : [];
      const arrB = Array.isArray(b) ? b : [];
      const max = Math.max(arrA.length, arrB.length);

      for (let i = 0; i < max; i += 1) {
        walk(arrA[i], arrB[i], `${path}[${i}]`);
      }
      return;
    }

    // Handle plain objects
    if (isPlainObject(a) || isPlainObject(b)) {
      const objA = isPlainObject(a) ? a : {};
      const objB = isPlainObject(b) ? b : {};
      const keys = new Set([...Object.keys(objA), ...Object.keys(objB)]);

      for (const key of keys) {
        const nextPath = path ? `${path}.${key}` : key;
        walk(objA[key], objB[key], nextPath);
      }
      return;
    }

    // Fallback: different primitives / non-plain objects
    diffs.push({
      path: path || "(root)",
      oldValue: safeToString(a),
      newValue: safeToString(b),
    });
  };

  // If both are objects but not plain objects (like Map/Set), stringify once
  if (
    isObject(oldValue) &&
    isObject(newValue) &&
    !isPlainObject(oldValue) &&
    !isPlainObject(newValue) &&
    !Array.isArray(oldValue) &&
    !Array.isArray(newValue)
  ) {
    if (safeToString(oldValue) !== safeToString(newValue)) {
      diffs.push({
        path: "(root)",
        oldValue: safeToString(oldValue),
        newValue: safeToString(newValue),
      });
    }
    return diffs;
  }

  walk(oldValue, newValue, "");
  return diffs;
}
