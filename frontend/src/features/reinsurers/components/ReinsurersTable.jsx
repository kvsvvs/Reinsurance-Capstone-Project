// src/features/reinsurers/components/ReinsurersTable.jsx
"use strict";

import React from "react";
import { Tag, Typography } from "antd";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";

/**
 * ReinsurersTable
 * Expected fields: id, name, code, country, rating, contactEmail, status
 */

const ratingColor = {
  AAA: "green",
  AA: "geekblue",
  A: "cyan",
  BBB: "gold",
  BB: "orange",
  B: "volcano",
};

const ReinsurersTable = {};

ReinsurersTable.columns = function columns() {
  return [
    {
      title: "Reinsurer",
      key: "name",
      render: (_v, row) => (
        <div style={{ display: "grid" }}>
          <Typography.Text strong>{row.name || "-"}</Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            Code: {row.code || "-"} • {row.country || "-"}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: "Rating",
      dataIndex: "rating",
      key: "rating",
      render: (v) =>
        v ? (
          <Tag
            color={ratingColor[String(v)] || "default"}
            style={{ borderRadius: 999, fontWeight: 700 }}
          >
            {String(v)}
          </Tag>
        ) : (
          <Typography.Text type="secondary">—</Typography.Text>
        ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (v) => (
        <Tag
          color={String(v) === "ACTIVE" ? "green" : "default"}
          style={{ borderRadius: 999, fontWeight: 700 }}
        >
          {String(v || "—")}
        </Tag>
      ),
    },
    {
      title: "Contact",
      dataIndex: "contactEmail",
      key: "contactEmail",
      render: (v) =>
        v ? (
          <a href={`mailto:${v}`}>{v}</a>
        ) : (
          <Typography.Text type="secondary">—</Typography.Text>
        ),
    },
  ];
};

ReinsurersTable.ErrorBanner = function ErrorBanner({
  isError,
  error,
  onRetry,
}) {
  if (!isError) return null;
  return (
    <div style={{ marginTop: 12 }}>
      <ErrorState
        title="Failed to load reinsurers"
        error={error}
        onRetry={onRetry}
      />
    </div>
  );
};

export default ReinsurersTable;
