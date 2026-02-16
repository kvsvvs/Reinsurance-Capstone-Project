// src/features/users/pages/RoleMatrixPage.jsx
"use strict";

import React from "react";
import { Card, Typography } from "antd";
import RoleMatrix from "../components/RoleBadge";
import { ROLES } from "../../../shared/constants/roles";

/**
 * RoleMatrixPage
 * - Placeholder for a more advanced enterprise matrix UI.
 * - In this scaffold, we show role labels and guidance.
 * - You can later evolve into a full matrix of roles x permissions.
 */

export default function RoleMatrixPage() {
  return (
    <Card title="Role Matrix" style={{ borderRadius: 12 }}>
      <Typography.Paragraph type="secondary">
        This page is intended for an enterprise Role → Permission matrix view.
        You can implement a grid showing which permissions are granted per role.
      </Typography.Paragraph>

      <div style={{ display: "grid", gap: 10 }}>
        {Object.values(ROLES).map((role) => (
          <div
            key={role}
            style={{ display: "flex", alignItems: "center", gap: 10 }}
          >
            <RoleMatrix role={role} />
            <Typography.Text type="secondary">{role}</Typography.Text>
          </div>
        ))}
      </div>
    </Card>
  );
}
