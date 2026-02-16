// src/features/audit/components/AuditLogsTable.jsx
"use strict";

import React from "react";
import { Tag, Typography } from "antd";
import { formatDateTime } from "../../../shared/utils/dates";

/**
 * AuditLogsTable
 * Expected row fields (best-effort):
 * - id, requestId, entityType, entityId, action, performedBy, createdAt
 * - oldValue, newValue (sometimes inside changes)
 */

const AuditLogsTable = {};

AuditLogsTable.columns = function columns({ onOpen }) {
  return [
    {
      title: "Time",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 190,
      render: (v) => <span>{formatDateTime(v)}</span>,
      sorter: true,
    },
    {
      title: "Entity",
      key: "entity",
      render: (_v, r) => (
        <div style={{ display: "grid" }}>
          <Typography.Text strong>{r.entityType || "—"}</Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {r.entityId || "—"}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: "Action",
      dataIndex: "action",
      key: "action",
      render: (v) => (
        <Tag color="geekblue" style={{ borderRadius: 999, fontWeight: 700 }}>
          {String(v || "—")}
        </Tag>
      ),
    },
    {
      title: "Performed By",
      dataIndex: "performedBy",
      key: "performedBy",
      render: (v) =>
        v ? (
          <Typography.Text>{String(v)}</Typography.Text>
        ) : (
          <Typography.Text type="secondary">—</Typography.Text>
        ),
    },
    {
      title: "Request ID",
      dataIndex: "requestId",
      key: "requestId",
      render: (v) =>
        v ? (
          <code style={{ fontSize: 12 }}>{String(v)}</code>
        ) : (
          <Typography.Text type="secondary">—</Typography.Text>
        ),
    },
    {
      title: "Details",
      key: "details",
      width: 120,
      render: (_v, r) => (
        <a onClick={() => onOpen?.(r)} style={{ fontWeight: 700 }}>
          View
        </a>
      ),
    },
  ];
};

export default AuditLogsTable;
