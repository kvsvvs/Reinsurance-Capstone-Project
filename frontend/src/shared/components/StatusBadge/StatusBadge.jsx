// src/shared/components/StatusBadge/StatusBadge.jsx
"use strict";

import React, { useMemo } from "react";
import { Tag, Tooltip } from "antd";
import { STATUS_BADGE_CONFIG, getStatusBadgeMeta } from "./statusBadge.config";

/**
 * Enterprise StatusBadge
 * - Centralized mapping of status -> color/label/tooltip
 * - Works across modules (users/policies/claims/treaties/reinsurance)
 *
 * Usage:
 * <StatusBadge status={row.status} domain="users" />
 * <StatusBadge status={policy.status} domain="policies" showIcon />
 */

export default function StatusBadge({
  status,
  domain,
  label,
  tooltip,
  color,
  size = "default",
}) {
  const meta = useMemo(() => {
    return getStatusBadgeMeta({ status, domain });
  }, [status, domain]);

  const finalLabel = label ?? meta.label ?? String(status ?? "UNKNOWN");
  const finalTooltip = tooltip ?? meta.tooltip;
  const finalColor = color ?? meta.color ?? "default";

  const tag = (
    <Tag
      color={finalColor}
      style={{
        borderRadius: 999,
        paddingInline: size === "small" ? 8 : 10,
        lineHeight: size === "small" ? "18px" : "20px",
        fontSize: size === "small" ? 12 : 13,
        fontWeight: 600,
        letterSpacing: 0.2,
      }}
    >
      {finalLabel}
    </Tag>
  );

  if (!finalTooltip) return tag;

  return (
    <Tooltip title={finalTooltip} placement="top">
      <span>{tag}</span>
    </Tooltip>
  );
}

export { STATUS_BADGE_CONFIG };
