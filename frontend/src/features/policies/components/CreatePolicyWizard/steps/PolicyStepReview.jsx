// src/features/policies/components/CreatePolicyWizard/steps/PolicyStepReview.jsx
"use strict";

import React from "react";
import { Card, Descriptions, Typography } from "antd";
import { formatDate } from "../../../../../shared/utils/dates";
import { formatMoney } from "../../../../../shared/utils/money";

/**
 * Step 3: Review
 * - Read-only summary before creating draft
 */

export default function PolicyStepReview({ value }) {
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 900 }}>
      <div>
        <Typography.Title level={5} style={{ margin: 0 }}>
          Review
        </Typography.Title>
        <Typography.Text type="secondary">
          Confirm details before creating the draft policy.
        </Typography.Text>
      </div>

      <Card style={{ borderRadius: 12 }}>
        <Descriptions size="small" column={{ xs: 1, sm: 2, md: 3 }}>
          <Descriptions.Item label="Insured Name">
            {value.insuredName || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Insured Type">
            {value.insuredType || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Line of Business">
            {value.lineOfBusiness || "-"}
          </Descriptions.Item>

          <Descriptions.Item label="Risk Category">
            {value.riskCategory || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Effective From">
            {formatDate(value.effectiveFrom)}
          </Descriptions.Item>
          <Descriptions.Item label="Effective To">
            {formatDate(value.effectiveTo)}
          </Descriptions.Item>

          <Descriptions.Item label="Sum Insured">
            {formatMoney(value.sumInsured, { currency: "₹", precision: 0 })}
          </Descriptions.Item>
          <Descriptions.Item label="Premium">
            {formatMoney(value.premium, { currency: "₹", precision: 0 })}
          </Descriptions.Item>
          <Descriptions.Item label="Retention Limit">
            {formatMoney(value.retentionLimit, { currency: "₹", precision: 0 })}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
}
