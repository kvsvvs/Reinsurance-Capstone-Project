// src/features/claims/components/ClaimStatusTimeline.jsx
"use strict";

import React, { useMemo } from "react";
import { Steps, Tag, Typography } from "antd";
import {
  CLAIM_STATUS,
  CLAIM_STATUS_LABELS,
  CLAIM_STATUS_FLOW,
} from "../../../shared/constants/claims";

/**
 * ClaimStatusTimeline
 * - Simple state machine visualization using AntD Steps
 * - Highlights current status
 */

export default function ClaimStatusTimeline({ claim }) {
  const status = String(claim?.status || CLAIM_STATUS.OPEN);

  const currentIndex = useMemo(() => {
    const idx = CLAIM_STATUS_FLOW.indexOf(status);
    return idx >= 0 ? idx : 0;
  }, [status]);

  const fraudFlag = claim?.fraudFlag || claim?.fraud?.flag || null;

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {fraudFlag ? (
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Tag color="red" style={{ borderRadius: 999, fontWeight: 700 }}>
            FRAUD FLAG
          </Tag>
          <Typography.Text type="secondary">
            Backend flagged this claim: <b>{String(fraudFlag)}</b>
          </Typography.Text>
        </div>
      ) : null}

      <Steps
        current={currentIndex}
        items={CLAIM_STATUS_FLOW.map((s) => ({
          title: CLAIM_STATUS_LABELS[s] || s,
          description:
            s === status ? <Tag color="processing">Current</Tag> : null,
        }))}
      />

      <div style={{ display: "grid", gap: 4 }}>
        <Typography.Text strong>Status: {status}</Typography.Text>
        <Typography.Text type="secondary">
          This view is driven by backend domain rules and permission-gated
          actions.
        </Typography.Text>
      </div>
    </div>
  );
}
