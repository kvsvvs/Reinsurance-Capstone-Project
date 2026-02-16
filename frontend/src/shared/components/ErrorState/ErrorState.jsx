// src/shared/components/ErrorState/ErrorState.jsx
"use strict";

import React from "react";
import { Alert, Button, Space, Typography } from "antd";

/**
 * ErrorState
 * - Standard error display for pages/widgets/tables
 * - Shows requestId when available (compliance-grade traceability)
 *
 * Supports:
 * - ApiError from apiClient (code, status, requestId, details)
 * - Generic JS errors
 */

export default function ErrorState({
  title = "Something went wrong",
  error,
  onRetry,
  retryText = "Retry",
  showDetails = false,
  style,
}) {
  const meta = normalizeErrorForDisplay(error);

  return (
    <div style={{ padding: 12, ...style }}>
      <Alert
        type="error"
        showIcon
        message={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <Typography.Text strong>{title}</Typography.Text>
            {onRetry ? (
              <Space>
                <Button size="small" onClick={onRetry}>
                  {retryText}
                </Button>
              </Space>
            ) : null}
          </div>
        }
        description={
          <div style={{ display: "grid", gap: 6 }}>
            <Typography.Text>{meta.message}</Typography.Text>

            <div
              style={{
                display: "flex",
                gap: 12,
                flexWrap: "wrap",
                opacity: 0.85,
              }}
            >
              {meta.code ? (
                <span>
                  Code: <code>{meta.code}</code>
                </span>
              ) : null}
              {meta.status ? (
                <span>
                  Status: <code>{meta.status}</code>
                </span>
              ) : null}
              {meta.requestId ? (
                <span>
                  Request ID: <code>{meta.requestId}</code>
                </span>
              ) : null}
            </div>

            {showDetails && meta.details ? (
              <pre
                style={{
                  background: "#0b1220",
                  color: "#dbeafe",
                  padding: 10,
                  borderRadius: 10,
                  overflow: "auto",
                  fontSize: 12,
                }}
              >
                {safeStringify(meta.details)}
              </pre>
            ) : null}
          </div>
        }
      />
    </div>
  );
}

function safeStringify(v) {
  try {
    return JSON.stringify(v, null, 2);
  } catch {
    return String(v);
  }
}

function normalizeErrorForDisplay(err) {
  if (!err) {
    return {
      message: "Unknown error",
      code: undefined,
      status: undefined,
      requestId: undefined,
      details: undefined,
    };
  }

  // ApiError from apiClient.js
  if (typeof err === "object" && (err.code || err.status || err.requestId)) {
    return {
      message: err.message || "Request failed",
      code: err.code,
      status: err.status,
      requestId: err.requestId,
      details: err.details,
    };
  }

  // generic error
  if (err instanceof Error) {
    return {
      message: err.message,
      code: undefined,
      status: undefined,
      requestId: undefined,
      details: undefined,
    };
  }

  return {
    message: String(err),
    code: undefined,
    status: undefined,
    requestId: undefined,
    details: undefined,
  };
}
