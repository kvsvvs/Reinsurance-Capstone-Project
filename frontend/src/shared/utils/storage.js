// src/shared/utils/storage.js
"use strict";

/**
 * storage.js
 * - Safe localStorage helpers (guards SSR / private mode)
 * - JSON helpers with fallback defaults
 */

function canUseStorage() {
  try {
    if (typeof window === "undefined") return false;
    const t = "__storage_test__";
    window.localStorage.setItem(t, "1");
    window.localStorage.removeItem(t);
    return true;
  } catch {
    return false;
  }
}

export const storage = {
  getItem(key) {
    if (!canUseStorage()) return null;
    return window.localStorage.getItem(key);
  },

  setItem(key, value) {
    if (!canUseStorage()) return;
    window.localStorage.setItem(key, value);
  },

  removeItem(key) {
    if (!canUseStorage()) return;
    window.localStorage.removeItem(key);
  },

  getJSON(key, fallback = null) {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  setJSON(key, value) {
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore
    }
  },
};
