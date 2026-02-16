// src/routes/ProtectedRoute.jsx
"use strict";

import React, { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROUTES } from "./route.constants";
import useAuth from "../shared/hooks/useAuth";

/**
 * ProtectedRoute
 * - Auth required
 * - If token expired, AuthProvider should set sessionExpired=true and we show modal elsewhere.
 * - Redirects to /login with returnTo
 */

export default function ProtectedRoute() {
  const auth = useAuth();
  const location = useLocation();

  // If auth is still bootstrapping, hold the route (AppShell can show global loader)
  if (auth.isBootstrapping) return null;

  if (!auth.isAuthenticated) {
    const returnTo = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`${ROUTES.LOGIN}?returnTo=${returnTo}`} replace />;
  }

  // If user exists but no permissions/role loaded, ensure refresh bootstrap occurs
  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    if (auth.isAuthenticated && !auth.user) {
      auth.bootstrap?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <Outlet />;
}
