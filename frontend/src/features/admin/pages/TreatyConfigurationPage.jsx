// src/features/admin/pages/TreatyConfigurationPage.jsx
"use strict";

import React from "react";
import { Card, Typography } from "antd";
import TreatyConfigurationPanel from "../components/TreatyConfigurationPanel";

/**
 * TreatyConfigurationPage
 * UI shell; backend contract not provided in blueprint.
 */

export default function TreatyConfigurationPage() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Card style={{ borderRadius: 12 }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          Treaty Configuration
        </Typography.Title>
        <Typography.Text type="secondary">
          Manage treaty profiles and defaults (admin-only).
        </Typography.Text>
      </Card>

      <Card style={{ borderRadius: 12 }}>
        <TreatyConfigurationPanel />
      </Card>
    </div>
  );
}
