// src/application/services/permission.service.js
"use strict";

const ValidationError = require("../../shared/errors/ValidationError");
const {
  ROLE_DEFAULT_PERMISSIONS,
  PERMISSIONS,
} = require("../../shared/constants/permissions");

function getRolePermissions(role) {
  return ROLE_DEFAULT_PERMISSIONS[role]
    ? [...ROLE_DEFAULT_PERMISSIONS[role]]
    : [];
}

function getEffectivePermissions(user) {
  if (!user) return [];
  const role = user.role;
  const base = new Set(getRolePermissions(role));
  const extra = Array.isArray(user.permissions) ? user.permissions : [];

  for (const p of extra) base.add(p);

  return Array.from(base);
}

function hasPermission(user, permission) {
  if (!permission) return false;
  const perms = getEffectivePermissions(user);
  return perms.includes(permission);
}

function hasAnyPermission(user, permissions = []) {
  if (!Array.isArray(permissions) || permissions.length === 0) return false;
  const perms = new Set(getEffectivePermissions(user));
  return permissions.some((p) => perms.has(p));
}

function hasAllPermissions(user, permissions = []) {
  if (!Array.isArray(permissions) || permissions.length === 0) return true;
  const perms = new Set(getEffectivePermissions(user));
  return permissions.every((p) => perms.has(p));
}

function assertPermission(user, permission) {
  if (!hasPermission(user, permission)) {
    throw new ValidationError({
      code: "PERMISSION_DENIED",
      message: "Permission denied",
      details: { required: permission },
    });
  }
}

module.exports = {
  PERMISSIONS,
  getRolePermissions,
  getEffectivePermissions,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  assertPermission,
};
