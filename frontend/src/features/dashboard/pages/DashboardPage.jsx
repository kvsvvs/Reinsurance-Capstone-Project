// src/features/dashboard/pages/DashboardPage.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Card, Col, Row, Typography } from "antd";
import DashboardFiltersBar from "../components/DashboardFiltersBar";
import ExposureByLobChart from "../components/ExposureByLobChart";
import ClaimsRatioKpi from "../components/ClaimsRatioKpi";
import ReinsurerDistributionChart from "../components/ReinsurerDistributionChart";
import LossRatioTrendChart from "../components/LossRatioTrendChart";

/**
 * Executive Dashboard
 * Endpoints:
 * - GET /dashboard/exposure-by-lob?status&asOf
 * - GET /dashboard/claims-ratio?asOf&from&to
 * - GET /dashboard/reinsurer-distribution?asOf
 * - GET /dashboard/loss-ratio-trend?months&end
 */

export default function DashboardPage() {
  const [filters, setFilters] = useState({
    status: "ACTIVE",
    asOf: null,
    from: null,
    to: null,
    months: 6,
    end: null,
  });

  const query = useMemo(
    () => ({
      status: filters.status || undefined,
      asOf: filters.asOf ? filters.asOf.toISOString() : undefined,
      from: filters.from ? filters.from.toISOString() : undefined,
      to: filters.to ? filters.to.toISOString() : undefined,
      months: filters.months || undefined,
      end: filters.end ? filters.end.toISOString() : undefined,
    }),
    [filters],
  );

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Card style={{ borderRadius: 12 }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          Executive Dashboard
        </Typography.Title>
        <Typography.Text type="secondary">
          Exposure, claims KPIs, reinsurer distribution, and loss ratio trend.
        </Typography.Text>

        <div style={{ marginTop: 12 }}>
          <DashboardFiltersBar value={filters} onChange={setFilters} />
        </div>
      </Card>

      <Row gutter={[12, 12]}>
        <Col xs={24} lg={16}>
          <ExposureByLobChart query={query} />
        </Col>
        <Col xs={24} lg={8}>
          <ClaimsRatioKpi query={query} />
        </Col>
      </Row>

      <Row gutter={[12, 12]}>
        <Col xs={24} lg={10}>
          <ReinsurerDistributionChart query={query} />
        </Col>
        <Col xs={24} lg={14}>
          <LossRatioTrendChart query={query} />
        </Col>
      </Row>
    </div>
  );
}
