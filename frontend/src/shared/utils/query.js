// src/shared/utils/query.js
"use strict";

/**
 * query.js
 * - Helpers for building clean query objects for server APIs
 * - Removes empty values and trims strings
 */

export function cleanQuery(params = {}) {
  const out = {};
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v == null) return;
    if (typeof v === "string") {
      const t = v.trim();
      if (!t) return;
      out[k] = t;
      return;
    }
    if (Array.isArray(v)) {
      const arr = v.filter((x) => x != null && String(x).trim() !== "");
      if (arr.length === 0) return;
      out[k] = arr;
      return;
    }
    out[k] = v;
  });
  return out;
}

export function withPagination({ page, limit, ...rest } = {}) {
  return cleanQuery({
    page: Number(page) || 1,
    limit: Number(limit) || 10,
    ...rest,
  });
}
