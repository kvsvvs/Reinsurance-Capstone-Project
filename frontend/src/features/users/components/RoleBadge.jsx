// src/features/users/components/RoleBadge.jsx
"use strict";

import React from "react";
import { Tag } from "antd";
import { ROLE_LABELS } from "../../../shared/constants/roles";

/**
 * RoleBadge
 * - Consistent role label chip
 */

const roleColor = {
  ADMIN: "volcano",
  UNDERWRITER: "geekblue",
  CLAIMS: "purple",
  REINSURANCE: "cyan",
  AUDITOR: "gold",
  VIEWER: "default",
};

export default function RoleBadge({ role }) {
  const r = String(role || "UNKNOWN");
  const label = ROLE_LABELS[r] || r;
  const color = roleColor[r] || "default";

  return (
    <Tag color={color} style={{ borderRadius: 999, fontWeight: 600 }}>
      {label}
    </Tag>
  );
}
