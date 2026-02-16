// src/features/policies/components/PolicyDetailsHeader.jsx
"use strict";

import React from "react";
import { Card, Descriptions, Typography } from "antd";
import PolicyStatusBadge from "./PolicyStatusBadge";
import { formatDate } from "../../../shared/utils/dates";
import { formatMoney } from "../../../shared/utils/money";

/**
 * PolicyDetailsHeader
 * - Summary card with status badge + key fields
 */

export default function PolicyDetailsHeader({ policy }) {
  if (!policy) return null;

  return (
    <Card style={{ borderRadius: 12 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "grid", gap: 4 }}>
          <Typography.Title level={4} style={{ margin: 0 }}>
            Policy {policy.policyNumber || policy.id}
          </Typography.Title>
          <Typography.Text type="secondary">
            {policy.insuredName || "-"}
          </Typography.Text>
        </div>

        <div>
          <PolicyStatusBadge status={policy.status} />
        </div>
      </div>

      <Descriptions
        style={{ marginTop: 14 }}
        size="small"
        column={{ xs: 1, sm: 2, md: 3, lg: 3 }}
      >
        <Descriptions.Item label="Insured Type">
          {policy.insuredType || "-"}
        </Descriptions.Item>
        <Descriptions.Item label="Line of Business">
          {policy.lineOfBusiness || "-"}
        </Descriptions.Item>
        <Descriptions.Item label="Risk Category">
          {policy.riskCategory || "-"}
        </Descriptions.Item>

        <Descriptions.Item label="Sum Insured">
          {formatMoney(policy.sumInsured, { currency: "₹" })}
        </Descriptions.Item>
        <Descriptions.Item label="Premium">
          {formatMoney(policy.premium, { currency: "₹" })}
        </Descriptions.Item>
        <Descriptions.Item label="Retention Limit">
          {formatMoney(policy.retentionLimit, { currency: "₹" })}
        </Descriptions.Item>

        <Descriptions.Item label="Effective From">
          {formatDate(policy.effectiveFrom)}
        </Descriptions.Item>
        <Descriptions.Item label="Effective To">
          {formatDate(policy.effectiveTo)}
        </Descriptions.Item>
        <Descriptions.Item label="Last Updated">
          {formatDate(
            policy.updatedAt || policy.updated_at || policy.lastUpdated,
            "YYYY-MM-DD",
          )}
        </Descriptions.Item>
      </Descriptions>
    </Card>
  );
}
