// src/features/claims/components/ClaimNotes.jsx
"use strict";

import React, { useMemo } from "react";
import { List, Typography } from "antd";
import { formatDateTime } from "../../../shared/utils/dates";

/**
 * ClaimNotes
 * - Shows notes/remarks from claim history if present
 * - Backends differ; we map common fields.
 */

export default function ClaimNotes({ claim }) {
  const notes = useMemo(() => {
    const raw = claim?.notes || claim?.history || claim?.auditTrail || [];
    if (!Array.isArray(raw)) return [];

    return raw
      .map((e) => ({
        at: e.at || e.timestamp || e.createdAt,
        by: e.performedBy || e.user || e.actor,
        text: e.remarks || e.note || e.reason || e.message,
      }))
      .filter((x) => x.text);
  }, [claim]);

  if (notes.length === 0) {
    return (
      <Typography.Text type="secondary">No notes available.</Typography.Text>
    );
  }

  return (
    <List
      itemLayout="horizontal"
      dataSource={notes}
      renderItem={(n, idx) => (
        <List.Item key={idx}>
          <List.Item.Meta
            title={
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "baseline",
                  flexWrap: "wrap",
                }}
              >
                <Typography.Text strong>
                  {n.by ? String(n.by) : "System"}
                </Typography.Text>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {formatDateTime(n.at)}
                </Typography.Text>
              </div>
            }
            description={<Typography.Text>{String(n.text)}</Typography.Text>}
          />
        </List.Item>
      )}
    />
  );
}
