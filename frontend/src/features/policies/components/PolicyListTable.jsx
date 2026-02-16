// src/features/policies/components/PolicyListTable.jsx
"use strict";

import React from "react";
import { Space, Typography } from "antd";
import PolicyStatusBadge from "./PolicyStatusBadge";
import { formatMoney } from "../../../shared/utils/money";
import { formatDate } from "../../../shared/utils/dates";

/**
 * PolicyListTable (columns)
 * NOTE: Backend list endpoint shape isn't fully specified.
 * Expect items to have fields: id, policyNumber?, insuredName, status, sumInsured, premium, effectiveFrom, effectiveTo
 */

const PolicyListTable = {};

PolicyListTable.columns = function columns() {
  return [
    {
      title: "Policy",
      dataIndex: "policyNumber",
      key: "policyNumber",
      render: (v, row) => (
        <div style={{ display: "grid" }}>
          <a href={`/policies/${row.id}`} style={{ fontWeight: 700 }}>
            {v || row.id}
          </a>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {row.insuredName || "-"}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (v) => <PolicyStatusBadge status={v} />,
      sorter: true,
    },
    {
      title: "Sum Insured",
      dataIndex: "sumInsured",
      key: "sumInsured",
      align: "right",
      render: (v) => (
        <span style={{ fontWeight: 600 }}>
          {formatMoney(v, { currency: "₹" })}
        </span>
      ),
      sorter: true,
    },
    {
      title: "Premium",
      dataIndex: "premium",
      key: "premium",
      align: "right",
      render: (v) => (
        <span style={{ fontWeight: 600 }}>
          {formatMoney(v, { currency: "₹" })}
        </span>
      ),
      sorter: true,
    },
    {
      title: "Effective",
      key: "effective",
      render: (_v, row) => (
        <Space direction="vertical" size={0}>
          <span>{formatDate(row.effectiveFrom)}</span>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            to {formatDate(row.effectiveTo)}
          </Typography.Text>
        </Space>
      ),
    },
  ];
};

export default PolicyListTable;
