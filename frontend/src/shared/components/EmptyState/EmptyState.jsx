// src/shared/components/EmptyState/EmptyState.jsx
"use strict";

import React from "react";
import { Empty, Button, Space, Typography } from "antd";

/**
 * Standard enterprise EmptyState
 * - Consistent look across tables/pages/widgets
 * - Supports primary/secondary actions
 *
 * Usage:
 * <EmptyState preset="noResults" onPrimary={() => ...} />
 * <EmptyState title="No policies" description="Create your first policy draft." />
 */

export default function EmptyState({
  preset,
  title,
  description,
  image = "/assets/empty-state.svg",
  primaryAction,
  secondaryAction,
  onPrimary,
  onSecondary,
  style,
}) {
  return (
    <div style={{ padding: "28px 0", ...style }}>
      <Empty
        image={image}
        imageStyle={{ height: 130, opacity: 0.95 }}
        description={
          <div style={{ display: "grid", gap: 6 }}>
            <Typography.Text strong style={{ fontSize: 14 }}>
              {title || (preset?.title ?? "No data")}
            </Typography.Text>

            <Typography.Text type="secondary">
              {description ||
                (preset?.description ?? "Nothing to display right now.")}
            </Typography.Text>

            {primaryAction || secondaryAction ? (
              <div style={{ marginTop: 6 }}>
                <Space>
                  {primaryAction ? (
                    <Button type="primary" onClick={onPrimary}>
                      {primaryAction.label}
                    </Button>
                  ) : null}
                  {secondaryAction ? (
                    <Button onClick={onSecondary}>
                      {secondaryAction.label}
                    </Button>
                  ) : null}
                </Space>
              </div>
            ) : null}
          </div>
        }
      />
    </div>
  );
}
