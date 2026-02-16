// src/features/policies/components/PolicyHistoryTimeline.jsx
"use strict";

import React, { useMemo } from "react";
import { Timeline, Typography } from "antd";
import { ClockCircleOutlined } from "@ant-design/icons";
import { formatDateTime } from "../../../shared/utils/dates";

/**
 * PolicyHistoryTimeline
 * - Audit-based feel
 * - Assumes policy.history[] exists OR policy.auditTrail[] exists.
 * - If backend differs, map it in one place here.
 */

export default function PolicyHistoryTimeline({ policy }) {
  const items = useMemo(() => {
    const raw = policy?.history || policy?.auditTrail || [];
    if (!Array.isArray(raw)) return [];

    return raw.map((e, idx) => {
      const ts = e.at || e.timestamp || e.createdAt;
      const title = e.action || e.event || e.status || "Update";
      const by = e.performedBy || e.user || e.actor;
      const note = e.note || e.reason || e.remarks;

      return {
        key: idx,
        dot: <ClockCircleOutlined style={{ fontSize: 14 }} />,
        children: (
          <div style={{ display: "grid", gap: 2 }}>
            <Typography.Text strong>{String(title)}</Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {formatDateTime(ts)} {by ? `• by ${by}` : ""}
            </Typography.Text>
            {note ? (
              <Typography.Text style={{ fontSize: 13 }}>
                {String(note)}
              </Typography.Text>
            ) : null}
          </div>
        ),
      };
    });
  }, [policy]);

  if (items.length === 0) {
    return (
      <Typography.Text type="secondary">
        No history events available.
      </Typography.Text>
    );
  }

  return <Timeline items={items} />;
}
