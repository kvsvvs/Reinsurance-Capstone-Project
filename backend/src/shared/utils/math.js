// src/shared/utils/math.js
"use strict";

/**
 * Math utilities:
 * - safe rounding
 * - percentage calculations
 * - currency-safe basic helpers (without decimal libraries)
 *
 * NOTE: For true financial precision, use a decimal library.
 * For this capstone, we enforce integer paise where needed.
 */

function isNumber(n) {
  return typeof n === "number" && Number.isFinite(n);
}

/**
 * Clamp a number between min and max.
 * @param {number} n
 * @param {number} min
 * @param {number} max
 */
function clamp(n, min, max) {
  if (!isNumber(n) || !isNumber(min) || !isNumber(max)) return NaN;
  return Math.min(Math.max(n, min), max);
}

/**
 * Round to N decimals (banker rounding not implemented; standard rounding).
 * @param {number} n
 * @param {number} decimals
 */
function round(n, decimals = 2) {
  if (
    !isNumber(n) ||
    !Number.isInteger(decimals) ||
    decimals < 0 ||
    decimals > 10
  )
    return NaN;
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

/**
 * Convert rupees to paise (integer).
 * @param {number} rupees
 * @returns {number} integer paise
 */
function rupeesToPaise(rupees) {
  if (!isNumber(rupees)) return NaN;
  return Math.round(rupees * 100);
}

/**
 * Convert paise to rupees (number).
 * @param {number} paise
 * @returns {number}
 */
function paiseToRupees(paise) {
  if (!isNumber(paise)) return NaN;
  return paise / 100;
}

/**
 * Percentage of value (e.g., 40% of 500 => 200).
 * @param {number} value
 * @param {number} percentage - 0..100
 */
function percentOf(value, percentage) {
  if (!isNumber(value) || !isNumber(percentage)) return NaN;
  return (value * percentage) / 100;
}

/**
 * Ensure the sum of allocations does not exceed total due to rounding.
 * Adjust the last allocation to reconcile.
 *
 * @param {number} total
 * @param {number[]} allocations
 * @returns {number[]} reconciled allocations
 */
function reconcileAllocations(total, allocations) {
  if (!isNumber(total) || !Array.isArray(allocations)) return [];

  const safe = allocations.map((a) => (isNumber(a) ? a : 0));
  const sum = safe.reduce((acc, x) => acc + x, 0);

  const diff = total - sum;
  if (safe.length === 0) return [];
  if (Math.abs(diff) < 1e-9) return safe;

  // Adjust last entry to reconcile
  const out = [...safe];
  out[out.length - 1] = out[out.length - 1] + diff;
  return out;
}

module.exports = {
  isNumber,
  clamp,
  round,
  rupeesToPaise,
  paiseToRupees,
  percentOf,
  reconcileAllocations,
};
