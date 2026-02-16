// src/layout/Page/PageHeader.jsx
"use strict";

import React from "react";
import { Card, Space, Typography } from "antd";

/**
 * PageHeader
 * - Standardized header with title, subtitle and actions
 *
 * Props:
 * - title: string
 * - subtitle?: string
 * - actions?: ReactNode
 */

export default function PageHeader({ title, subtitle, actions }) {
  return (
    <Card style={{ borderRadius: 12 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 10,
          alignItems: "flex-start",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "grid", gap: 4 }}>
          <Typography.Title level={4} style={{ margin: 0 }}>
            {title}
          </Typography.Title>
          {subtitle ? (
            <Typography.Text type="secondary">{subtitle}</Typography.Text>
          ) : null}
        </div>

        {actions ? <Space wrap>{actions}</Space> : null}
      </div>
    </Card>
  );
}
