// src/shared/utils/pick.js
"use strict";

function pick(obj, keys) {
  if (!obj || typeof obj !== "object") return {};
  if (!Array.isArray(keys)) return {};

  const out = {};
  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      out[key] = obj[key];
    }
  }
  return out;
}

module.exports = pick;
