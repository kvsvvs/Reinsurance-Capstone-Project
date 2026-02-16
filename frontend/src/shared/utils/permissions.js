// src/shared/utils/permissions.js
"use strict";

/**
 * permissions.js (utils)
 * - Pure helper functions for RBAC checks
 * - Works with:
 *   - permissions array
 *   - permissions Set
 */

function toSet(perms) {
  if (!perms) return new Set();
  if (perms instanceof Set) return perms;
  if (Array.isArray(perms)) return new Set(perms.filter(Boolean));
  return new Set();
}

export function can(perms, permission) {
  if (!permission) return true;
  const set = toSet(perms);
  return set.has(permission);
}

export function canAny(perms, required = []) {
  if (!required || required.length === 0) return true;
  const set = toSet(perms);
  return required.some((p) => set.has(p));
}

export function canAll(perms, required = []) {
  if (!required || required.length === 0) return true;
  const set = toSet(perms);
  return required.every((p) => set.has(p));
}

export function hasRole(userRole, role) {
  if (!role) return true;
  return userRole === role;
}

export function hasAnyRole(userRole, roles = []) {
  if (!roles || roles.length === 0) return true;
  return roles.includes(userRole);
}
