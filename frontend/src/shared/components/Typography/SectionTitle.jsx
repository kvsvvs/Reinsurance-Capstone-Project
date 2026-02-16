// src/shared/components/Typography/SectionTitle.jsx
"use strict";

import React from "react";
import { Typography } from "antd";

/**
 * SectionTitle
 * - Consistent headings for enterprise screens (filters, panels, forms)
 *
 * Usage:
 * <SectionTitle title="Policy Overview" subtitle="Key details and workflow status" />
 */

export default function SectionTitle({ title, subtitle, extra, style }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        ...style,
      }}
    >
      <div>
        <Typography.Title level={5} style={{ margin: 0 }}>
          {title}
        </Typography.Title>
        {subtitle ? (
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            {subtitle}
          </Typography.Text>
        ) : null}
      </div>

      {extra ? <div>{extra}</div> : null}
    </div>
  );
}
