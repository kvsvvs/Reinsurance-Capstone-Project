// src/shared/utils/omit.js
"use strict";

function omit(obj, keys) {
  if (!obj || typeof obj !== "object") return {};
  if (!Array.isArray(keys) || keys.length === 0) return { ...obj };

  const blacklist = new Set(keys);
  const out = {};

  for (const [k, v] of Object.entries(obj)) {
    if (!blacklist.has(k)) out[k] = v;
  }

  return out;
}

module.exports = omit;
