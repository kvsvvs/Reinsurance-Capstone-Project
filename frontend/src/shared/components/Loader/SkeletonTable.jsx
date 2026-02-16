// src/shared/components/Loader/SkeletonTable.jsx
"use strict";

import React, { useMemo } from "react";
import { Card, Skeleton } from "antd";

/**
 * SkeletonTable
 * - Consistent loading skeleton for tables
 * - Useful while server pagination / filters are loading
 *
 * Usage:
 * <SkeletonTable title="Users" columns={6} rows={8} />
 */

export default function SkeletonTable({
  title,
  columns = 6,
  rows = 8,
  showHeader = true,
  style,
}) {
  const headerCells = useMemo(
    () => Array.from({ length: columns }, (_, i) => i),
    [columns],
  );
  const bodyRows = useMemo(
    () => Array.from({ length: rows }, (_, i) => i),
    [rows],
  );

  return (
    <Card title={title} style={{ borderRadius: 12, ...style }}>
      {/* Toolbar skeleton */}
      {showHeader ? (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <Skeleton.Input active size="default" style={{ width: 260 }} />
          <div style={{ display: "flex", gap: 10 }}>
            <Skeleton.Input active size="default" style={{ width: 140 }} />
            <Skeleton.Button active />
          </div>
        </div>
      ) : null}

      {/* Table header */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gap: 12,
          padding: "10px 12px",
          background: "rgba(0,0,0,0.02)",
          borderRadius: 10,
          marginBottom: 10,
        }}
      >
        {headerCells.map((c) => (
          <Skeleton.Input
            key={c}
            active
            size="small"
            style={{ width: "70%" }}
          />
        ))}
      </div>

      {/* Table rows */}
      <div style={{ display: "grid", gap: 10 }}>
        {bodyRows.map((r) => (
          <div
            key={r}
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              gap: 12,
              padding: "10px 12px",
              border: "1px solid rgba(0,0,0,0.05)",
              borderRadius: 10,
            }}
          >
            {headerCells.map((c) => (
              <Skeleton.Input
                key={`${r}-${c}`}
                active
                size="small"
                style={{ width: c === 0 ? "85%" : "65%" }}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Pagination skeleton */}
      <div
        style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}
      >
        <Skeleton.Button active style={{ width: 220 }} />
      </div>
    </Card>
  );
}
