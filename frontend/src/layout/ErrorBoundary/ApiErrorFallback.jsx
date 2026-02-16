// src/layout/ErrorBoundary/ApiErrorFallback.jsx
"use strict";

import React from "react";
import { Button, Result, Typography } from "antd";

/**
 * ApiErrorFallback
 * - Used as ErrorBoundary fallback.
 * - Keeps enterprise tone and offers refresh.
 */

export default function ApiErrorFallback() {
  return (
    <Result
      status="error"
      title="Something went wrong"
      subTitle="The page encountered an unexpected error while rendering."
      extra={[
        <Button
          type="primary"
          key="refresh"
          onClick={() => window.location.reload()}
        >
          Refresh
        </Button>,
      ]}
    >
      <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
        If the issue persists, note the request ID from any error toast and
        contact support.
      </Typography.Paragraph>
    </Result>
  );
}
