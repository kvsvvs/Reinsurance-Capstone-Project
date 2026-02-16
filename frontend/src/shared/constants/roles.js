// src/shared/constants/roles.js
"use strict";

/**
 * roles.js
 * Keep role strings aligned with backend role enum.
 * If your backend uses different exact values, update here only.
 */

export const ROLES = Object.freeze({
  UNDERWRITER: "UNDERWRITER",
  CLAIMS_ADJUSTER: "CLAIMS_ADJUSTER",
  REINSURANCE_MANAGER: "REINSURANCE_MANAGER",
  ADMIN: "ADMIN",
  USER: "USER",
});

export const ROLE_LABELS = Object.freeze({
  [ROLES.ADMIN]: "Admin",
  [ROLES.UNDERWRITER]: "Underwriter",
  [ROLES.CLAIMS_ADJUSTER]: "Claims Adjuster",
  [ROLES.REINSURANCE_MANAGER]: "Reinsurance Manager",
  [ROLES.USER]: "User",
});

/**
 * For RoleRoute convenience
 */
export const ADMIN_ROLES = Object.freeze([ROLES.ADMIN]);

/**
 * Optional: use for role-based landing pages/nav
 */
export const DEFAULT_ROUTE_BY_ROLE = Object.freeze({
  [ROLES.ADMIN]: "/dashboard",
  [ROLES.UNDERWRITER]: "/policies",
  [ROLES.CLAIMS_ADJUSTER]: "/claims",
  [ROLES.REINSURANCE_MANAGER]: "/reinsurance/exposure",
  [ROLES.USER]: "/policies",
});
