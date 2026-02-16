// src/layout/Access/Unauthorized.jsx
"use strict";

import React from "react";
import { Button, Result, Typography } from "antd";
import { Link, useLocation } from "react-router-dom";
import { ROUTES } from "../../routes/route.constants";

/**
 * Unauthorized
 * - Shown when user is not authenticated (or hit a public guard)
 */

export default function Unauthorized() {
  const location = useLocation();
  const returnTo = encodeURIComponent(
    location.state?.returnTo || ROUTES.DASHBOARD,
  );

  return (
    <Result
      status="401"
      title="Unauthorized"
      subTitle="You must sign in to access this resource."
      extra={[
        <Link key="login" to={`${ROUTES.LOGIN}?returnTo=${returnTo}`}>
          <Button type="primary">Go to Login</Button>
        </Link>,
        <Link key="home" to={ROUTES.DASHBOARD}>
          <Button>Go to Dashboard</Button>
        </Link>,
      ]}
    >
      <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
        If you believe this is a mistake, contact your administrator.
      </Typography.Paragraph>
    </Result>
  );
}
