// src/features/reinsurance/components/AllocationTable.jsx
"use strict";

import React, { useMemo } from "react";
import { Table, Typography } from "antd";
import { formatMoney } from "../../../shared/utils/money";

/**
 * AllocationTable
 * Expected row shape (best-effort):
 * - reinsurerId / reinsurerCode / reinsurerName
 * - cededAmount, retainedAmount?, sharePercentage?
 * - rating?, country?
 */

export default function AllocationTable({ rows, loading }) {
  const data = Array.isArray(rows) ? rows : [];

  const columns = useMemo(
    () => [
      {
        title: "Reinsurer",
        key: "reinsurer",
        render: (_v, r) => (
          <div style={{ display: "grid" }}>
            <Typography.Text strong>
              {r.reinsurerName || r.reinsurerCode || r.reinsurerId || "-"}
            </Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {r.rating ? `Rating: ${r.rating}` : ""}{" "}
              {r.country ? `• ${r.country}` : ""}
            </Typography.Text>
          </div>
        ),
      },
      {
        title: "Share %",
        dataIndex: "sharePercentage",
        key: "sharePercentage",
        align: "right",
        render: (v) =>
          v == null ? (
            <Typography.Text type="secondary">—</Typography.Text>
          ) : (
            <b>{Number(v).toFixed(2)}%</b>
          ),
      },
      {
        title: "Ceded",
        dataIndex: "cededAmount",
        key: "cededAmount",
        align: "right",
        render: (v) => <b>{formatMoney(v, { currency: "₹", precision: 0 })}</b>,
      },
      {
        title: "Retained",
        dataIndex: "retainedAmount",
        key: "retainedAmount",
        align: "right",
        render: (v) =>
          v == null ? (
            <Typography.Text type="secondary">—</Typography.Text>
          ) : (
            <b>{formatMoney(v, { currency: "₹", precision: 0 })}</b>
          ),
      },
    ],
    [],
  );

  return (
    <Table
      bordered
      size="middle"
      loading={loading}
      columns={columns}
      dataSource={data}
      rowKey={(r, i) => r.id || r.reinsurerId || r.reinsurerCode || i}
      pagination={false}
      style={{ borderRadius: 12, overflow: "hidden" }}
    />
  );
}
