// src/features/treaties/components/TreatyListTable.jsx
"use strict";

import React from "react";
import { Tag, Typography } from "antd";
import { TREATY_TYPE_LABELS } from "../../../shared/constants/reinsurance";
import { formatDate } from "../../../shared/utils/dates";
import { formatMoney } from "../../../shared/utils/money";

/**
 * TreatyListTable
 * Expected fields: id, treatyType, status, reinsurerName?, reinsurerId, applicableLOBs, sharePercentage, retentionLimit, treatyLimit, effectiveFrom, effectiveTo
 */

const TreatyListTable = {};

TreatyListTable.columns = function columns() {
  return [
    {
      title: "Treaty",
      key: "treaty",
      render: (_v, row) => (
        <div style={{ display: "grid" }}>
          <a href={`/treaties/${row.id}/edit`} style={{ fontWeight: 700 }}>
            {row.id}
          </a>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {TREATY_TYPE_LABELS[row.treatyType] || row.treatyType || "-"} •{" "}
            {row.status || "-"}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: "Reinsurer",
      key: "reinsurer",
      render: (_v, row) => (
        <Typography.Text>
          {row.reinsurerName || row.reinsurerId || "-"}
        </Typography.Text>
      ),
    },
    {
      title: "LOBs",
      dataIndex: "applicableLOBs",
      key: "applicableLOBs",
      render: (v) =>
        Array.isArray(v) && v.length ? (
          <span style={{ display: "inline-flex", gap: 6, flexWrap: "wrap" }}>
            {v.slice(0, 3).map((x) => (
              <Tag key={x} style={{ borderRadius: 999 }}>
                {String(x)}
              </Tag>
            ))}
            {v.length > 3 ? (
              <Typography.Text type="secondary">
                +{v.length - 3}
              </Typography.Text>
            ) : null}
          </span>
        ) : (
          <Typography.Text type="secondary">—</Typography.Text>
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
      sorter: true,
    },
    {
      title: "Limits",
      key: "limits",
      render: (_v, row) => (
        <div style={{ display: "grid" }}>
          <Typography.Text>
            Retention:{" "}
            <b>
              {formatMoney(row.retentionLimit, { currency: "₹", precision: 0 })}
            </b>
          </Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            Treaty:{" "}
            {formatMoney(row.treatyLimit, { currency: "₹", precision: 0 })}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: "Effective",
      key: "effective",
      render: (_v, row) => (
        <Typography.Text>
          {formatDate(row.effectiveFrom)} → {formatDate(row.effectiveTo)}
        </Typography.Text>
      ),
    },
  ];
};

export default TreatyListTable;
