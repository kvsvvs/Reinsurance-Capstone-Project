// src/providers/AppConfigProvider.jsx
"use strict";

import React, { createContext, useMemo, useState } from "react";

/**
 * AppConfigProvider
 * - Central place for "app-level" configuration:
 *   - environment flags
 *   - feature toggles
 *   - UI preferences (sidebar collapsed, density, etc.)
 *
 * Keep it lean; avoid turning it into a global store.
 * Use React Query for server state, Context for cross-cutting UI/app config.
 */

const AppConfigContext = createContext(null);

const DEFAULTS = {
  sidebarCollapsed: false,
  tableDensity: "middle", // 'small' | 'middle' | 'large' (AntD)
  enableDevTools: Boolean(import.meta.env.DEV),
  appName: "Insurance & Reinsurance Suite",
};

export function AppConfigProvider({ children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    DEFAULTS.sidebarCollapsed,
  );
  const [tableDensity, setTableDensity] = useState(DEFAULTS.tableDensity);

  const value = useMemo(
    () => ({
      appName: DEFAULTS.appName,
      enableDevTools: DEFAULTS.enableDevTools,
      sidebarCollapsed,
      setSidebarCollapsed,
      tableDensity,
      setTableDensity,
    }),
    [sidebarCollapsed, tableDensity],
  );

  return (
    <AppConfigContext.Provider value={value}>
      {children}
    </AppConfigContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppConfig() {
  const ctx = React.useContext(AppConfigContext);
  if (!ctx)
    throw new Error("useAppConfig must be used within <AppConfigProvider />");
  return ctx;
}
