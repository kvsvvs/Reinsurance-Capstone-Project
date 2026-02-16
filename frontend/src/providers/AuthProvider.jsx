// src/providers/AuthProvider.jsx
"use strict";

import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Modal } from "antd";
import { authService } from "../services/authService";
import {
  clearAuthTokens,
  getAuthTokens,
  setAuthTokens,
  setOnSessionExpired,
} from "../services/apiClient";

/**
 * Production-grade Auth Provider
 * - Holds user in memory (and persists minimal user to localStorage for demo)
 * - Tokens handled by apiClient (in-memory + localStorage)
 * - Wires apiClient session-expired events -> SessionExpired modal
 * - Provides login/logout/refresh helpers
 *
 * Backend contract:
 * login/refresh return: { user, tokens }
 */

const USER_KEY = "ims.user.v1";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  });

  const [sessionExpired, setSessionExpired] = useState({
    open: false,
    reason: null,
    requestId: null,
  });

  const isAuthenticated = Boolean(getAuthTokens()?.accessToken && user);

  const persistUser = useCallback((nextUser) => {
    setUser(nextUser || null);
    if (!nextUser) localStorage.removeItem(USER_KEY);
    else localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
  }, []);

  const hardLogout = useCallback(() => {
    clearAuthTokens();
    persistUser(null);
  }, [persistUser]);

  const login = useCallback(
    async ({ email, password }) => {
      const { data } = await authService.login({ email, password });
      // data: { user, tokens }
      if (data?.tokens) setAuthTokens(data.tokens);
      persistUser(data?.user || null);
      return data;
    },
    [persistUser],
  );

  const refresh = useCallback(async () => {
    const tokens = getAuthTokens();
    if (!tokens?.refreshToken) {
      hardLogout();
      throw new Error("No refresh token available");
    }
    const { data } = await authService.refresh(tokens.refreshToken);
    if (data?.tokens) setAuthTokens(data.tokens);
    persistUser(data?.user || null);
    return data;
  }, [hardLogout, persistUser]);

  const logout = useCallback(
    async ({ allDevices } = {}) => {
      const tokens = getAuthTokens();
      try {
        await authService.logout({
          refreshToken: tokens?.refreshToken,
          allDevices: Boolean(allDevices),
        });
      } finally {
        hardLogout();
      }
    },
    [hardLogout],
  );

  // Wire apiClient session expiry -> modal
  useEffect(() => {
    setOnSessionExpired(({ reason, requestId }) => {
      setSessionExpired({ open: true, reason, requestId: requestId || null });
    });

    return () => setOnSessionExpired(null);
  }, []);

  // Optional: eager refresh on boot if token exists but user missing (demo-safe)
  useEffect(() => {
    const tokens = getAuthTokens();
    if (tokens?.accessToken && !user) {
      // We don't know /me endpoint, so best effort: attempt refresh to rehydrate user
      refresh().catch(() => {
        // If refresh fails, hardLogout already clears
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      accessToken: getAuthTokens()?.accessToken || null,
      refreshToken: getAuthTokens()?.refreshToken || null,
      login,
      refresh,
      logout,
      hardLogout,
      setUser: persistUser, // controlled setter
    }),
    [user, isAuthenticated, login, refresh, logout, hardLogout, persistUser],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}

      <Modal
        open={sessionExpired.open}
        title="Session expired"
        okText="Log in again"
        cancelText="Dismiss"
        onOk={() => {
          hardLogout();
          // route to login (router-agnostic)
          window.location.assign("/login");
        }}
        onCancel={() => {
          setSessionExpired({ open: false, reason: null, requestId: null });
        }}
      >
        <div style={{ display: "grid", gap: 8 }}>
          <div>Your session is no longer valid. Please log in again.</div>
          {sessionExpired.reason ? (
            <div style={{ opacity: 0.75 }}>
              Reason: <b>{sessionExpired.reason}</b>
            </div>
          ) : null}
          {sessionExpired.requestId ? (
            <div style={{ opacity: 0.75 }}>
              Request ID: <code>{sessionExpired.requestId}</code>
            </div>
          ) : null}
        </div>
      </Modal>
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider />");
  return ctx;
}
