// src/features/claims/components/ClaimDocuments.jsx
"use strict";

import React from "react";
import { Empty, Typography } from "antd";

/**
 * ClaimDocuments
 * - Placeholder for attachments
 * - Backend contract not provided for documents; keep a consistent UI slot
 */

export default function ClaimDocuments({ claim }) {
  const docs = claim?.documents || [];

  if (!Array.isArray(docs) || docs.length === 0) {
    return (
      <div style={{ padding: "12px 0" }}>
        <Empty
          description={
            <Typography.Text type="secondary">
              No documents attached.
            </Typography.Text>
          }
        />
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 8 }}>
      {docs.map((d, idx) => (
        <div
          key={idx}
          style={{
            border: "1px solid rgba(0,0,0,0.08)",
            borderRadius: 10,
            padding: 10,
            display: "flex",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <div style={{ display: "grid" }}>
            <Typography.Text strong>
              {d.name || `Document ${idx + 1}`}
            </Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {d.type || "FILE"} • {d.size ? `${d.size} bytes` : ""}
            </Typography.Text>
          </div>
          {d.url ? (
            <a href={d.url} target="_blank" rel="noreferrer">
              View
            </a>
          ) : (
            <Typography.Text type="secondary">—</Typography.Text>
          )}
        </div>
      ))}
    </div>
  );
}
