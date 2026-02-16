// src/shared/utils/format.js
"use strict";

/**
 * format.js
 * General formatting utilities (strings, numbers, fallbacks)
 */

export function safeText(v, fallback = "-") {
  if (v === 0) return "0";
  if (v === false) return "false";
  if (v == null) return fallback;
  const s = String(v).trim();
  return s.length ? s : fallback;
}

export function truncateMiddle(str, head = 8, tail = 6) {
  const s = String(str || "");
  if (s.length <= head + tail + 3) return s;
  return `${s.slice(0, head)}...${s.slice(-tail)}`;
}

export function toTitleCase(input) {
  const s = String(input || "").trim();
  if (!s) return "";
  return s
    .toLowerCase()
    .split(/[\s_-]+/g)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function formatPercent(value, { precision = 2, fallback = "-" } = {}) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return `${n.toFixed(precision)}%`;
}
