// src/layout/Access/AccessDenied.jsx
"use strict";

import React from "react";
import { Button, Result, Typography } from "antd";
import { Link } from "react-router-dom";
import { ROUTES } from "../../routes/route.constants";
import useAuth from "../../shared/hooks/useAuth";

/**
 * AccessDenied
 * - Shown when authenticated but lacks role/permission for route
 */

export default function AccessDenied() {
  const auth = useAuth();

  return (
    <Result
      status="403"
      title="Access denied"
      subTitle="You don’t have permission to view this page."
      extra={[
        <Link key="dashboard" to={ROUTES.DASHBOARD}>
          <Button type="primary">Back to Dashboard</Button>
        </Link>,
        <Button
          key="logout"
          danger
          onClick={() => auth.logout?.({ allDevices: false })}
        >
          Logout
        </Button>,
      ]}
    >
      <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
        Your access is controlled by RBAC. If you need access, request the
        correct role/permissions from Admin.
      </Typography.Paragraph>
    </Result>
  );
}
