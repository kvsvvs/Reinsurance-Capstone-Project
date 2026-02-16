// src/routes/AppRoutes.jsx
"use strict";

import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ROUTES } from "./route.constants";

import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";

import AppShell from "../layout/AppShell/AppShell";

// Access pages
import Unauthorized from "../layout/Access/Unauthorized";
import AccessDenied from "../layout/Access/AccessDenied";

// Auth
import { LoginPage, LogoutHandler } from "../features/auth";

// Features
import { DashboardPage } from "../features/dashboard";
import {
  UsersListPage,
  RoleMatrixPage,
  PermissionEditorPage,
} from "../features/users";
import {
  PoliciesListPage,
  PolicyDetailsPage,
  CreatePolicyWizardPage,
} from "../features/policies";
import { ClaimsListPage, ClaimDetailsPage } from "../features/claims";
import { ReinsurersListPage } from "../features/reinsurers";
import { TreatiesListPage, TreatyFormPage } from "../features/treaties";
import {
  RiskAllocationPage,
  ReinsurerExposurePage,
} from "../features/reinsurance";
import { AuditLogsPage } from "../features/audit";
import {
  AdminHomePage,
  ThresholdConfigPage,
  TreatyConfigurationPage,
} from "../features/admin";

import { PERMISSIONS } from "../shared/constants/permissions";
import { ROLES } from "../shared/constants/roles";

/**
 * AppRoutes
 * - Public: /login, /logout, /unauthorized, /access-denied
 * - Protected: everything else inside AppShell
 * - RoleRoute used for admin-only areas (RBAC)
 */

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      <Route path={ROUTES.LOGOUT} element={<LogoutHandler />} />
      <Route path={ROUTES.UNAUTHORIZED} element={<Unauthorized />} />
      <Route path={ROUTES.ACCESS_DENIED} element={<AccessDenied />} />

      {/* Protected area */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route
            path={ROUTES.ROOT}
            element={<Navigate to={ROUTES.DASHBOARD} replace />}
          />
          <Route
            path={ROUTES.DASHBOARD}
            element={
              <RoleRoute anyPermissions={[PERMISSIONS.DASHBOARD_VIEW]}>
                <DashboardPage />
              </RoleRoute>
            }
          />

          {/* Users (Admin) */}
          <Route
            path={ROUTES.USERS}
            element={
              <RoleRoute
                roles={[ROLES.ADMIN]}
                anyPermissions={[PERMISSIONS.USERS_VIEW]}
              >
                <UsersListPage />
              </RoleRoute>
            }
          />
          <Route
            path={ROUTES.USERS_ROLE_MATRIX}
            element={
              <RoleRoute
                roles={[ROLES.ADMIN]}
                anyPermissions={[PERMISSIONS.USERS_EDIT_PERMISSIONS]}
              >
                <RoleMatrixPage />
              </RoleRoute>
            }
          />
          <Route
            path={ROUTES.USERS_PERMISSIONS}
            element={
              <RoleRoute
                roles={[ROLES.ADMIN]}
                anyPermissions={[PERMISSIONS.USERS_EDIT_PERMISSIONS]}
              >
                <PermissionEditorPage />
              </RoleRoute>
            }
          />

          {/* Policies */}
          <Route
            path={ROUTES.POLICIES}
            element={
              <RoleRoute anyPermissions={[PERMISSIONS.POLICIES_VIEW]}>
                <PoliciesListPage />
              </RoleRoute>
            }
          />
          <Route
            path={ROUTES.POLICY_CREATE}
            element={
              <RoleRoute anyPermissions={[PERMISSIONS.POLICIES_CREATE]}>
                <CreatePolicyWizardPage />
              </RoleRoute>
            }
          />
          <Route
            path={ROUTES.POLICY_DETAILS}
            element={
              <RoleRoute anyPermissions={[PERMISSIONS.POLICIES_VIEW]}>
                <PolicyDetailsPage />
              </RoleRoute>
            }
          />

          {/* Claims */}
          <Route
            path={ROUTES.CLAIMS}
            element={
              <RoleRoute anyPermissions={[PERMISSIONS.CLAIMS_VIEW]}>
                <ClaimsListPage />
              </RoleRoute>
            }
          />
          <Route
            path={ROUTES.CLAIM_DETAILS}
            element={
              <RoleRoute anyPermissions={[PERMISSIONS.CLAIMS_VIEW]}>
                <ClaimDetailsPage />
              </RoleRoute>
            }
          />

          {/* Reinsurers */}
          <Route
            path={ROUTES.REINSURERS}
            element={
              <RoleRoute anyPermissions={[PERMISSIONS.REINSURERS_VIEW]}>
                <ReinsurersListPage />
              </RoleRoute>
            }
          />

          {/* Treaties */}
          <Route
            path={ROUTES.TREATIES}
            element={
              <RoleRoute anyPermissions={[PERMISSIONS.TREATIES_VIEW]}>
                <TreatiesListPage />
              </RoleRoute>
            }
          />
          <Route
            path={ROUTES.TREATY_CREATE}
            element={
              <RoleRoute anyPermissions={[PERMISSIONS.TREATIES_CREATE]}>
                <TreatyFormPage />
              </RoleRoute>
            }
          />
          <Route
            path={ROUTES.TREATY_EDIT}
            element={
              <RoleRoute anyPermissions={[PERMISSIONS.TREATIES_EDIT]}>
                <TreatyFormPage />
              </RoleRoute>
            }
          />

          {/* Reinsurance */}
          <Route
            path={ROUTES.REINSURANCE_RISK_ALLOCATION}
            element={
              <RoleRoute anyPermissions={[PERMISSIONS.REINSURANCE_VIEW]}>
                <RiskAllocationPage />
              </RoleRoute>
            }
          />
          <Route
            path={ROUTES.REINSURANCE_EXPOSURE}
            element={
              <RoleRoute anyPermissions={[PERMISSIONS.REINSURANCE_VIEW]}>
                <ReinsurerExposurePage />
              </RoleRoute>
            }
          />

          {/* Audit */}
          <Route
            path={ROUTES.AUDIT}
            element={
              <RoleRoute anyPermissions={[PERMISSIONS.AUDIT_VIEW]}>
                <AuditLogsPage />
              </RoleRoute>
            }
          />

          {/* Admin */}
          <Route
            path={ROUTES.ADMIN}
            element={
              <RoleRoute
                roles={[ROLES.ADMIN]}
                anyPermissions={[PERMISSIONS.ADMIN_VIEW]}
              >
                <AdminHomePage />
              </RoleRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_THRESHOLDS}
            element={
              <RoleRoute
                roles={[ROLES.ADMIN]}
                anyPermissions={[PERMISSIONS.ADMIN_THRESHOLD_CONFIG]}
              >
                <ThresholdConfigPage />
              </RoleRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_TREATY_CONFIGURATION}
            element={
              <RoleRoute
                roles={[ROLES.ADMIN]}
                anyPermissions={[PERMISSIONS.ADMIN_TREATY_CONFIG]}
              >
                <TreatyConfigurationPage />
              </RoleRoute>
            }
          />

          {/* Not found */}
          <Route
            path={ROUTES.NOT_FOUND}
            element={<Navigate to={ROUTES.DASHBOARD} replace />}
          />
        </Route>
      </Route>
    </Routes>
  );
}
