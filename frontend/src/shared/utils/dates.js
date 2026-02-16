// src/shared/utils/dates.js
"use strict";

import dayjs from "dayjs";

/**
 * dates.js
 * - Consistent date parsing/formatting
 * - Keep backend compatibility (ISO strings)
 */

export function toISO(value) {
  if (!value) return null;
  const d = typeof value === "string" ? dayjs(value) : dayjs(value);
  if (!d.isValid()) return null;
  return d.toISOString();
}

export function formatDate(value, fmt = "YYYY-MM-DD", fallback = "-") {
  if (!value) return fallback;
  const d = dayjs(value);
  if (!d.isValid()) return fallback;
  return d.format(fmt);
}

export function formatDateTime(
  value,
  fmt = "YYYY-MM-DD HH:mm",
  fallback = "-",
) {
  if (!value) return fallback;
  const d = dayjs(value);
  if (!d.isValid()) return fallback;
  return d.format(fmt);
}

export function isValidDate(value) {
  if (!value) return false;
  return dayjs(value).isValid();
}

export function isSameOrBefore(a, b, unit = "day") {
  const da = dayjs(a);
  const db = dayjs(b);
  if (!da.isValid() || !db.isValid()) return false;
  return da.isSame(db, unit) || da.isBefore(db, unit);
}
