// src/features/admin/pages/ThresholdConfigPage.jsx
"use strict";

import React from "react";
import { Card, Typography } from "antd";
import ThresholdConfigForm from "../components/ThresholdConfigForm";

/**
 * ThresholdConfigPage
 * - Backend endpoints not provided in blueprint; this is a UI shell.
 * - Wire useAdminConfig() once backend contract is ready.
 */

export default function ThresholdConfigPage() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Card style={{ borderRadius: 12 }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          Threshold Configuration
        </Typography.Title>
        <Typography.Text type="secondary">
          Admin-only configuration. Changes should be auditable.
        </Typography.Text>
      </Card>

      <Card style={{ borderRadius: 12 }}>
        <ThresholdConfigForm />
      </Card>
    </div>
  );
}
