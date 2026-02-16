// src/features/dashboard/components/ReinsurerDistributionChart.jsx
"use strict";

import React, { useMemo } from "react";
import { Card, Empty, Space, Statistic, Typography, Divider } from "antd";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import useReinsurerDistribution from "../hooks/useReinsurerDistribution";
import Loader from "../../../shared/components/Loader/Loader";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";
import { formatMoney } from "../../../shared/utils/money";

/**
 * ReinsurerDistributionChart
 * Backend payload:
 * { success:true, data:{ items:[{ reinsurer, cededExposure, percentageOfCeded, allocationCount }], totals, meta } }
 */

const COLORS = [
  "#1677ff",
  "#52c41a",
  "#faad14",
  "#eb2f96",
  "#13c2c2",
  "#722ed1",
  "#f5222d",
];

export default function ReinsurerDistributionChart({ query }) {
  const { data, isLoading, isError, error, refetch } = useReinsurerDistribution(
    { asOf: query.asOf },
  );

  const payload = useMemo(() => {
    // supports either raw response or already-unwrapped data
    // Prefer items at data.items; otherwise try data.data.items; otherwise fallback.
    const root = data?.items ? data : data?.data?.items ? data.data : data;
    return root || {};
  }, [data]);

  const rows = useMemo(() => {
    const raw = payload?.items || [];
    if (!Array.isArray(raw)) return [];

    return raw.map((r) => {
      const reinsurerName =
        r?.reinsurer?.name ||
        r?.reinsurerName ||
        r?.name ||
        r?.reinsurerId ||
        "UNKNOWN";

      const ceded = Number(r?.cededExposure ?? r?.cededTotal ?? r?.value ?? 0);

      return {
        id: r?.reinsurerId || r?.reinsurer?.id || reinsurerName,
        name: reinsurerName,
        value: ceded, // for pie
        cededExposure: ceded,
        percentageOfCeded: Number(r?.percentageOfCeded ?? 0),
        allocationCount: Number(r?.allocationCount ?? 0),
        code: r?.reinsurer?.code || null,
        rating: r?.reinsurer?.rating || null,
        country: r?.reinsurer?.country || null,
        status: r?.reinsurer?.status || null,
      };
    });
  }, [payload]);

  const totals = payload?.totals || {};
  const meta = payload?.meta || null;

  return (
    <Card title="Reinsurer Distribution" style={{ borderRadius: 12 }}>
      {isLoading ? <Loader text="Loading distribution…" /> : null}

      {isError ? (
        <ErrorState
          title="Failed to load distribution"
          error={error}
          onRetry={refetch}
        />
      ) : null}

      {!isLoading && !isError && rows.length === 0 ? (
        <Empty description="No data" />
      ) : null}

      {!isLoading && !isError && rows.length ? (
        <div style={{ display: "grid", gap: 12 }}>
          {/* Totals */}
          <Space wrap>
            <Statistic
              title="Total Ceded Exposure"
              value={formatMoney(Number(totals.totalCededExposure || 0), {
                currency: "₹",
                precision: 0,
              })}
              valueStyle={{ fontWeight: 800 }}
            />
            <Statistic
              title="Reinsurer Count"
              value={Number(totals.reinsurerCount || rows.length)}
            />
          </Space>

          {/* Chart */}
          <div style={{ width: "100%", height: 320 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={rows}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={2}
                >
                  {rows.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v, _, p) => {
                    const amount = formatMoney(v, {
                      currency: "₹",
                      precision: 0,
                    });
                    const pct = Number(p?.payload?.percentageOfCeded ?? 0);
                    const allocs = Number(p?.payload?.allocationCount ?? 0);
                    return [
                      `${amount} • ${pct.toFixed(2)}% • ${allocs} alloc`,
                      "Ceded",
                    ];
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Details list (shows ALL data nicely) */}
          <Divider style={{ margin: "4px 0" }} />
          <div style={{ display: "grid", gap: 8 }}>
            {rows.map((r) => (
              <div
                key={r.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                  flexWrap: "wrap",
                  padding: "10px 12px",
                  border: "1px solid #f0f0f0",
                  borderRadius: 10,
                }}
              >
                <div style={{ minWidth: 260 }}>
                  <Typography.Text strong>{r.name}</Typography.Text>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      {[
                        r.code ? `Code: ${r.code}` : null,
                        r.rating ? `Rating: ${r.rating}` : null,
                        r.country ? `Country: ${r.country}` : null,
                        r.status ? `Status: ${r.status}` : null,
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </Typography.Text>
                  </div>
                </div>

                <Space wrap>
                  <Statistic
                    title="Ceded Exposure"
                    value={formatMoney(r.cededExposure, {
                      currency: "₹",
                      precision: 0,
                    })}
                  />
                  <Statistic
                    title="% of Ceded"
                    value={r.percentageOfCeded}
                    precision={2}
                    suffix="%"
                  />
                  <Statistic title="Allocations" value={r.allocationCount} />
                </Space>
              </div>
            ))}
          </div>

          {meta ? (
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              Meta: asOf={String(meta.asOf)} • includeDeleted=
              {String(meta.includeDeleted)} • includeInactiveReinsurers=
              {String(meta.includeInactiveReinsurers)}
            </Typography.Text>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
