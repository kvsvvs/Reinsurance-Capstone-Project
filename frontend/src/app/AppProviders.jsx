// src/app/AppProviders.jsx
"use strict";

import React from "react";
import { ConfigProvider } from "antd";
import { QueryClientProvider } from "@tanstack/react-query";

import queryClient from "./queryClient";
import { antdTheme } from "./theme";

import { AuthProvider } from "../providers/AuthProvider";
import { PermissionProvider } from "../providers/PermissionProvider";
import { AppConfigProvider } from "../providers/AppConfigProvider";

import { ToastProvider } from "../shared/components/Feedback/ToastProvider";

/**
 * AppProviders
 * - Ant Design theming
 * - React Query client
 * - Auth + Permission context
 * - Toast notifications
 */

export default function AppProviders({ children }) {
  return (
    <ConfigProvider theme={antdTheme}>
      <QueryClientProvider client={queryClient}>
        <AppConfigProvider>
          <AuthProvider>
            <PermissionProvider>
              <ToastProvider>{children}</ToastProvider>
            </PermissionProvider>
          </AuthProvider>
        </AppConfigProvider>
      </QueryClientProvider>
    </ConfigProvider>
  );
}
