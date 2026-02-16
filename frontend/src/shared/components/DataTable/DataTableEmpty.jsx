// src/shared/components/DataTable/DataTableEmpty.jsx
"use strict";

import React from "react";
import { Empty, Typography } from "antd";

/**
 * Standard empty state for all tables
 * - Keeps enterprise consistency
 * - Uses public/assets/empty-state.svg when available
 */

export default function DataTableEmpty({
  title = "No data",
  description,
  image = "/assets/empty-state.svg",
}) {
  return (
    <div style={{ padding: "28px 0" }}>
      <Empty
        image={image}
        imageStyle={{ height: 110, opacity: 0.95 }}
        description={
          <div style={{ display: "grid", gap: 4 }}>
            <Typography.Text strong>{title}</Typography.Text>
            {description ? (
              <Typography.Text type="secondary">{description}</Typography.Text>
            ) : null}
          </div>
        }
      />
    </div>
  );
}
