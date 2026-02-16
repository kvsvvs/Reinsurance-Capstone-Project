// src/layout/AppShell/layout.config.js
"use strict";

import { ROUTES } from "../../routes/route.constants";
import { PERMISSIONS } from "../../shared/constants/permissions";
import { ROLES } from "../../shared/constants/roles";

/**
 * layout.config.js
 * Central navigation definition (RBAC aware)
 *
 * Each item:
 * - key, label, path, icon (antd icon component optional)
 * - anyPermissions?: string[]  (if present, user must have at least one)
 * - allPermissions?: string[]  (if present, user must have all)
 * - roles?: string[]           (if present, user role must be included)
 * - children?: item[]
 */

export const NAV_ITEMS = [
  {
    key: "dashboard",
    label: "Dashboard",
    path: ROUTES.DASHBOARD,
    anyPermissions: [PERMISSIONS.DASHBOARD_VIEW],
  },

  {
    key: "core",
    label: "Core",
    type: "group",
    children: [
      {
        key: "policies",
        label: "Policies",
        path: ROUTES.POLICIES,
        anyPermissions: [PERMISSIONS.POLICIES_VIEW],
      },
      {
        key: "claims",
        label: "Claims",
        path: ROUTES.CLAIMS,
        anyPermissions: [PERMISSIONS.CLAIMS_VIEW],
      },
      {
        key: "reinsurers",
        label: "Reinsurers",
        path: ROUTES.REINSURERS,
        anyPermissions: [PERMISSIONS.REINSURERS_VIEW],
      },
      {
        key: "treaties",
        label: "Treaties",
        path: ROUTES.TREATIES,
        anyPermissions: [PERMISSIONS.TREATIES_VIEW],
      },
      {
        key: "reinsurance",
        label: "Reinsurance",
        type: "submenu",
        anyPermissions: [PERMISSIONS.REINSURANCE_VIEW],
        children: [
          {
            key: "risk-allocation",
            label: "Risk Allocation",
            path: ROUTES.REINSURANCE_RISK_ALLOCATION,
            anyPermissions: [PERMISSIONS.REINSURANCE_VIEW],
          },
          {
            key: "exposure",
            label: "Reinsurer Exposure",
            path: ROUTES.REINSURANCE_EXPOSURE,
            anyPermissions: [PERMISSIONS.REINSURANCE_VIEW],
          },
        ],
      },
    ],
  },

  {
    key: "governance",
    label: "Governance",
    type: "group",
    children: [
      {
        key: "audit",
        label: "Audit Logs",
        path: ROUTES.AUDIT,
        anyPermissions: [PERMISSIONS.AUDIT_VIEW],
      },
      {
        key: "users",
        label: "Users",
        path: ROUTES.USERS,
        roles: [ROLES.ADMIN],
        anyPermissions: [PERMISSIONS.USERS_VIEW],
      },
      {
        key: "admin",
        label: "Admin",
        path: ROUTES.ADMIN,
        roles: [ROLES.ADMIN],
        anyPermissions: [PERMISSIONS.ADMIN_VIEW],
      },
    ],
  },
];

/**
 * App header / breadcrumb config
 */
export const APP_META = Object.freeze({
  brandName: "Insurance & Reinsurance Suite",
  shortName: "IR Suite",
});
