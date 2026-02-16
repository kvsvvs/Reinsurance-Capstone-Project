// src/providers/PermissionProvider.jsx
"use strict";

import React, { createContext, useMemo } from "react";
import { useAuth } from "./AuthProvider";

/**
 * PermissionProvider
 * - Normalizes permissions to Set for O(1) checks
 * - Exposes helpers:
 *   can(permission)
 *   canAny([...])
 *   canAll([...])
 *   hasRole(role) / hasAnyRole([...])
 *
 * Source of truth:
 * - user.permissions array (also JWT claims in backend, but frontend uses user payload)
 */

const PermissionContext = createContext(null);

function toSet(perms) {
  if (!Array.isArray(perms)) return new Set();
  return new Set(perms.filter(Boolean));
}

export function PermissionProvider({ children }) {
  const { user } = useAuth();

  const permissionsSet = useMemo(
    () => toSet(user?.permissions),
    [user?.permissions],
  );

  const value = useMemo(() => {
    const role = user?.role || null;

    const can = (perm) => {
      if (!perm) return true;
      return permissionsSet.has(perm);
    };

    const canAny = (perms) => {
      if (!perms || perms.length === 0) return true;
      return perms.some((p) => permissionsSet.has(p));
    };

    const canAll = (perms) => {
      if (!perms || perms.length === 0) return true;
      return perms.every((p) => permissionsSet.has(p));
    };

    const hasRole = (r) => (r ? role === r : true);
    const hasAnyRole = (roles) => {
      if (!roles || roles.length === 0) return true;
      return roles.includes(role);
    };

    return {
      role,
      permissionsSet,
      can,
      canAny,
      canAll,
      hasRole,
      hasAnyRole,
    };
  }, [permissionsSet, user?.role]);

  return (
    <PermissionContext.Provider value={value}>
      {children}
    </PermissionContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePermissions() {
  const ctx = React.useContext(PermissionContext);
  if (!ctx)
    throw new Error(
      "usePermissions must be used within <PermissionProvider />",
    );
  return ctx;
}

/**
 * Optional helper component for gating UI at component level.
 * Usage:
 * <Can any={['POLICY_APPROVE']}><Button/></Can>
 */
export function Can({ any, all, role, roles, children, fallback = null }) {
  const p = usePermissions();

  const ok =
    (role ? p.hasRole(role) : true) &&
    (roles ? p.hasAnyRole(roles) : true) &&
    (any ? p.canAny(any) : true) &&
    (all ? p.canAll(all) : true);

  return ok ? children : fallback;
}
