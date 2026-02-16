// src/features/reinsurance/pages/ReinsurerExposurePage.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Card, DatePicker, Input, Space, Typography } from "antd";
import dayjs from "dayjs";
import ReinsurerExposureTable from "../components/ReinsurerExposureTable";
import useReinsurerExposure from "../hooks/useReinsurerExposure";

/**
 * ReinsurerExposurePage
 * - GET /reinsurance/reinsurers/exposure?reinsurerId=&asOf=
 * - Shows % of total ceded and totals
 */

export default function ReinsurerExposurePage() {
  const [reinsurerId, setReinsurerId] = useState("");
  const [asOf, setAsOf] = useState(null);

  const query = useMemo(
    () => ({
      reinsurerId: reinsurerId.trim() || undefined,
      asOf: asOf ? asOf.toISOString() : undefined,
    }),
    [reinsurerId, asOf],
  );

  const { data, isLoading, isError, error, refetch } =
    useReinsurerExposure(query);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Card style={{ borderRadius: 12 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <div>
            <Typography.Title level={4} style={{ margin: 0 }}>
              Reinsurer Exposure
            </Typography.Title>
            <Typography.Text type="secondary">
              Aggregated exposure and share of total ceded across policies.
            </Typography.Text>
          </div>

          <Space wrap>
            <Input
              placeholder="Reinsurer ID (optional)"
              value={reinsurerId}
              onChange={(e) => setReinsurerId(e.target.value)}
              style={{ width: 240 }}
              allowClear
            />
            <DatePicker
              placeholder="As Of (optional)"
              value={asOf ? dayjs(asOf) : null}
              onChange={(d) => setAsOf(d ? d.toDate() : null)}
              style={{ width: 200 }}
              allowClear
            />
            {isError ? (
              <a onClick={() => refetch()} style={{ color: "#ef4444" }}>
                Retry
              </a>
            ) : null}
          </Space>
        </div>
      </Card>

      <ReinsurerExposureTable
        rows={data?.items || data || []}
        loading={isLoading}
        error={error}
      />
    </div>
  );
}
