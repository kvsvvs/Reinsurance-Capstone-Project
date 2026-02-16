// src/features/reinsurance/components/ReinsurerExposureTable.jsx
"use strict";

import React, { useMemo } from "react";
import { Card, Table, Typography } from "antd";
import { formatMoney } from "../../../shared/utils/money";

/**
 * ReinsurerExposureTable
 * Endpoint returns: "reinsurer exposure aggregation"
 * We'll support common shapes:
 * [
 *   { reinsurerId, reinsurerName?, cededTotal, policyCount, percentOfTotalCeded }
 * ]
 */

export default function ReinsurerExposureTable({ rows, loading, error }) {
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
        title: "Policies",
        dataIndex: "policyCount",
        key: "policyCount",
        align: "right",
        render: (v) =>
          v == null ? (
            <Typography.Text type="secondary">—</Typography.Text>
          ) : (
            <b>{Number(v)}</b>
          ),
      },
      {
        title: "Ceded Total",
        dataIndex: "cededTotal",
        key: "cededTotal",
        align: "right",
        render: (v) => <b>{formatMoney(v, { currency: "₹", precision: 0 })}</b>,
      },
      {
        title: "% of Total Ceded",
        dataIndex: "percentOfTotalCeded",
        key: "percentOfTotalCeded",
        align: "right",
        render: (v) =>
          v == null ? (
            <Typography.Text type="secondary">—</Typography.Text>
          ) : (
            <b>{Number(v).toFixed(2)}%</b>
          ),
      },
    ],
    [],
  );

  return (
    <Card style={{ borderRadius: 12 }}>
      {error ? (
        <Typography.Text type="danger">
          Failed to load exposure.
        </Typography.Text>
      ) : null}

      <Table
        bordered
        size="middle"
        loading={loading}
        columns={columns}
        dataSource={data}
        rowKey={(r, i) => r.reinsurerId || r.id || i}
        pagination={false}
        style={{ marginTop: 10 }}
      />
    </Card>
  );
}
