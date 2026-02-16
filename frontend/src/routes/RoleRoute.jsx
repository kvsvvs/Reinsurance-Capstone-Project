// src/routes/RoleRoute.jsx
"use strict";

import React, { useMemo } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../shared/hooks/useAuth";
import usePermissions from "../shared/hooks/usePermissions";
import { ROUTES } from "./route.constants";

export default function RoleRoute({
  roles,
  anyPermissions,
  allPermissions,
  children,
}) {
  const auth = useAuth();
  const perms = usePermissions();
  const location = useLocation();

  const allowed = useMemo(() => {
    if (!auth.isAuthenticated) return false;

    if (Array.isArray(roles) && roles.length) {
      const userRole = String(auth.user?.role || "").toUpperCase();
      const required = roles.map((r) => String(r).toUpperCase());
      const roleOk = required.includes(userRole);
      if (!roleOk) return false;
    }

    if (Array.isArray(anyPermissions) && anyPermissions.length) {
      const anyOk = anyPermissions.some((p) => perms.can(p));
      if (!anyOk) return false;
    }

    if (Array.isArray(allPermissions) && allPermissions.length) {
      const allOk = allPermissions.every((p) => perms.can(p));
      if (!allOk) return false;
    }

    return true;
  }, [
    auth.isAuthenticated,
    auth.user?.role,
    roles,
    anyPermissions,
    allPermissions,
    perms,
  ]);

  if (auth.isBootstrapping) return null;

  if (!auth.isAuthenticated) {
    const returnTo = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`${ROUTES.LOGIN}?returnTo=${returnTo}`} replace />;
  }

  if (!allowed) {
    return <Navigate to={ROUTES.ACCESS_DENIED} replace />;
  }

  // ✅ IMPORTANT: wrapper mode support
  return children ? children : <Outlet />;
}
