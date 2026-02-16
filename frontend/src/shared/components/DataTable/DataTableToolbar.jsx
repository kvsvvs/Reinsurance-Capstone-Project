// src/shared/components/DataTable/DataTableToolbar.jsx
"use strict";

import React from "react";
import { Space } from "antd";

/**
 * Standard toolbar container for DataTable
 * - Left section: filters/search
 * - Right section: actions (buttons)
 *
 * Usage:
 * <DataTableToolbar
 *   left={<Space>...</Space>}
 *   right={<Button type="primary">Create</Button>}
 * />
 */

export default function DataTableToolbar({
  left,
  right,
  gap = 12,
  wrap = true,
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap,
        flexWrap: wrap ? "wrap" : "nowrap",
      }}
    >
      <div style={{ minWidth: 260 }}>
        {left ? (
          <Space size="middle" wrap={wrap}>
            {left}
          </Space>
        ) : null}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        {right ? (
          <Space size="middle" wrap={wrap}>
            {right}
          </Space>
        ) : null}
      </div>
    </div>
  );
}
