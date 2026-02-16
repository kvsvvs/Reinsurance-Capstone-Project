// src/shared/hooks/useAuth.js
"use strict";

import { useAuth as useAuthFromProvider } from "../../providers/AuthProvider";

/**
 * useAuth (shared)
 * - Thin re-export so feature modules import from shared/hooks consistently.
 *
 * Usage:
 * const { user, isAuthenticated, login, logout } = useAuth();
 */

export default function useAuth() {
  return useAuthFromProvider();
}
