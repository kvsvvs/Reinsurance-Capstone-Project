// src/shared/utils/money.js
"use strict";

/**
 * money.js
 * - Currency and numeric formatting helpers
 */

export function toNumber(value, fallback = null) {
  if (value === "" || value == null) return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function formatMoney(
  value,
  { currency = "", precision = 2, fallback = "-" } = {},
) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;

  const formatted = n.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: precision,
  });

  return currency ? `${currency} ${formatted}` : formatted;
}

export function clampNumber(value, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, n));
}
