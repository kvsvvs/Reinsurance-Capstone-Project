// src/layout/AppShell/AppShell.jsx
"use strict";

import React, { useMemo } from "react";
import { Layout } from "antd";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import Breadcrumbs from "./Breadcrumbs";
import NotificationCenter from "./NotificationCenter";
import SessionExpiredModal from "../Access/SessionExpiredModal";
import useAuth from "../../shared/hooks/useAuth";
import ErrorBoundary from "../ErrorBoundary/ErrorBoundary";
import ApiErrorFallback from "../ErrorBoundary/ApiErrorFallback";

const { Sider, Header, Content } = Layout;

/**
 * AppShell
 * - Enterprise app frame:
 *   Sidebar (RBAC aware)
 *   TopBar (user menu, logout, notifications)
 *   Breadcrumbs
 *   NotificationCenter
 *   Outlet for routes
 * - Handles session expired modal based on AuthProvider state
 */

export default function AppShell() {
  const auth = useAuth();
  const location = useLocation();

  const contentKey = useMemo(() => location.pathname, [location.pathname]);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        width={260}
        theme="light"
        style={{ borderRight: "1px solid rgba(0,0,0,0.06)" }}
      >
        <Sidebar />
      </Sider>

      <Layout>
        <Header
          style={{
            background: "#fff",
            borderBottom: "1px solid rgba(0,0,0,0.06)",
            padding: "0 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <TopBar />
        </Header>

        <Content style={{ padding: 16, background: "#f5f7fb" }}>
          <div
            style={{
              maxWidth: 1400,
              margin: "0 auto",
              display: "grid",
              gap: 12,
            }}
          >
            <Breadcrumbs />

            <ErrorBoundary fallback={<ApiErrorFallback />}>
              <div
                key={contentKey}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  background: "#fff",
                  border: "1px solid rgba(0,0,0,0.06)",
                }}
              >
                <Outlet />
              </div>
            </ErrorBoundary>
          </div>
        </Content>
      </Layout>

      <NotificationCenter />

      <SessionExpiredModal
        open={Boolean(auth.sessionExpired)}
        onRelogin={() => auth.logout?.({ allDevices: false })}
        onRefresh={() => auth.refresh?.()}
      />
    </Layout>
  );
}
