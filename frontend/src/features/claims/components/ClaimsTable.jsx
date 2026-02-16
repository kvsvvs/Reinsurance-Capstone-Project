// src/features/claims/components/ClaimsTable.jsx
"use strict";

import React from "react";
import { Space, Typography } from "antd";
import StatusBadge from "../../../shared/components/StatusBadge/StatusBadge";
import { formatMoney } from "../../../shared/utils/money";
import { formatDate } from "../../../shared/utils/dates";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";

/**
 * ClaimsTable (columns)
 * Expected fields: id, policyId, claimAmount, approvedAmount?, status, incidentDate, reportedDate, fraudFlag?
 */

const ClaimsTable = {};

ClaimsTable.columns = function columns() {
  return [
    {
      title: "Claim",
      dataIndex: "id",
      key: "id",
      render: (v, row) => (
        <div style={{ display: "grid" }}>
          <a href={`/claims/${row.id}`} style={{ fontWeight: 700 }}>
            {v}
          </a>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            Policy: {row.policyId || "-"}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (v) => <StatusBadge domain="claims" status={v} />,
      sorter: true,
    },
    {
      title: "Claim Amount",
      dataIndex: "claimAmount",
      key: "claimAmount",
      align: "right",
      render: (v) => (
        <span style={{ fontWeight: 600 }}>
          {formatMoney(v, { currency: "₹" })}
        </span>
      ),
      sorter: true,
    },
    {
      title: "Incident / Reported",
      key: "dates",
      render: (_v, row) => (
        <Space direction="vertical" size={0}>
          <span>Incident: {formatDate(row.incidentDate)}</span>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            Reported: {formatDate(row.reportedDate)}
          </Typography.Text>
        </Space>
      ),
    },
    {
      title: "Fraud",
      dataIndex: "fraudFlag",
      key: "fraudFlag",
      render: (v) =>
        v ? (
          <span style={{ color: "#ef4444", fontWeight: 700 }}>{String(v)}</span>
        ) : (
          <Typography.Text type="secondary">—</Typography.Text>
        ),
    },
  ];
};

ClaimsTable.ErrorBanner = function ErrorBanner({ isError, error, onRetry }) {
  if (!isError) return null;
  return (
    <div style={{ marginTop: 12 }}>
      <ErrorState
        title="Failed to load claims"
        error={error}
        onRetry={onRetry}
      />
    </div>
  );
};

export default ClaimsTable;
