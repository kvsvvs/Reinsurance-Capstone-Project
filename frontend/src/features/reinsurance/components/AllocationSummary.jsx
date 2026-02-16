// src/features/reinsurance/components/AllocationSummary.jsx
"use strict";

import React from "react";
import { Card, Col, Row, Statistic, Typography } from "antd";
import { formatMoney } from "../../../shared/utils/money";

/**
 * AllocationSummary
 * Expected summary shape:
 * - retainedTotal, cededTotal, total, cededPercent, retainedPercent
 */

export default function AllocationSummary({ summary }) {
  const s = summary || {};

  // best-effort derives
  const ceded = Number(s.cededTotal ?? s.ceded ?? 0);
  const retained = Number(s.retainedTotal ?? s.retained ?? 0);
  const total = Number(s.total ?? ceded + retained);
  const cededPct = Number.isFinite(Number(s.cededPercent))
    ? Number(s.cededPercent)
    : total > 0
      ? (ceded / total) * 100
      : 0;
  const retainedPct = Number.isFinite(Number(s.retainedPercent))
    ? Number(s.retainedPercent)
    : total > 0
      ? (retained / total) * 100
      : 0;

  return (
    <Row gutter={[12, 12]}>
      <Col xs={24} md={8}>
        <Card style={{ borderRadius: 12 }}>
          <Statistic
            title="Total"
            value={formatMoney(total, { currency: "₹", precision: 0 })}
          />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            Sum of retained + ceded
          </Typography.Text>
        </Card>
      </Col>
      <Col xs={24} md={8}>
        <Card style={{ borderRadius: 12 }}>
          <Statistic
            title="Retained"
            value={formatMoney(retained, { currency: "₹", precision: 0 })}
          />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {retainedPct.toFixed(2)}% of total
          </Typography.Text>
        </Card>
      </Col>
      <Col xs={24} md={8}>
        <Card style={{ borderRadius: 12 }}>
          <Statistic
            title="Ceded"
            value={formatMoney(ceded, { currency: "₹", precision: 0 })}
          />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {cededPct.toFixed(2)}% of total
          </Typography.Text>
        </Card>
      </Col>
    </Row>
  );
}
