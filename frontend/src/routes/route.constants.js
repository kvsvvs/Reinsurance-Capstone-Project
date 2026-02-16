// src/routes/route.constants.js
"use strict";

export const ROUTES = Object.freeze({
  ROOT: "/",
  LOGIN: "/login",
  LOGOUT: "/logout",

  DASHBOARD: "/dashboard",

  USERS: "/users",
  USERS_ROLE_MATRIX: "/users/role-matrix",
  USERS_PERMISSIONS: "/users/permissions",

  POLICIES: "/policies",
  POLICY_DETAILS: "/policies/:policyId",
  POLICY_CREATE: "/policies/new",

  CLAIMS: "/claims",
  CLAIM_DETAILS: "/claims/:claimId",

  REINSURERS: "/reinsurers",

  TREATIES: "/treaties",
  TREATY_CREATE: "/treaties/new",
  TREATY_EDIT: "/treaties/:treatyId/edit",

  REINSURANCE_RISK_ALLOCATION: "/reinsurance/risk-allocation",
  REINSURANCE_EXPOSURE: "/reinsurance/exposure",

  AUDIT: "/audit",

  ADMIN: "/admin",
  ADMIN_THRESHOLDS: "/admin/thresholds",
  ADMIN_TREATY_CONFIGURATION: "/admin/treaty-configuration",

  UNAUTHORIZED: "/unauthorized",
  ACCESS_DENIED: "/access-denied",
  NOT_FOUND: "*",
});

/**
 * Helpers
 */
export function buildPolicyDetailsPath(policyId) {
  return `/policies/${encodeURIComponent(String(policyId))}`;
}
export function buildClaimDetailsPath(claimId) {
  return `/claims/${encodeURIComponent(String(claimId))}`;
}
export function buildTreatyEditPath(treatyId) {
  return `/treaties/${encodeURIComponent(String(treatyId))}/edit`;
}
