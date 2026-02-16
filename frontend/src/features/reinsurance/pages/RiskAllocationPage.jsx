// src/features/reinsurance/pages/RiskAllocationPage.jsx
"use strict";

import React, { useState } from "react";
import { Card, Input, Space, Typography } from "antd";
import RiskAllocationView from "../components/RiskAllocationView";

/**
 * RiskAllocationPage
 * - Allows entering a policyId to view allocation snapshot
 * - In a real app you'd navigate here from PolicyDetails with policyId param
 */

export default function RiskAllocationPage() {
  const [policyId, setPolicyId] = useState("");

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Card style={{ borderRadius: 12 }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          Risk Allocation
        </Typography.Title>
        <Typography.Text type="secondary">
          View retained vs ceded allocation snapshot and validation
          warnings/errors.
        </Typography.Text>

        <div style={{ marginTop: 12 }}>
          <Space wrap>
            <Input
              style={{ width: 420 }}
              placeholder="Enter Policy ID"
              value={policyId}
              onChange={(e) => setPolicyId(e.target.value)}
              allowClear
            />
            <Typography.Text type="secondary">
              Tip: open from policy details for a smoother workflow.
            </Typography.Text>
          </Space>
        </div>
      </Card>

      <RiskAllocationView policyId={policyId.trim() || null} />
    </div>
  );
}
