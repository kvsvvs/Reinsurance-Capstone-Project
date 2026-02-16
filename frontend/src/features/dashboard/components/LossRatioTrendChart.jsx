// src/features/dashboard/components/LossRatioTrendChart.jsx
"use strict";

import React, { useMemo } from "react";
import { Card, Empty } from "antd";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import useLossRatioTrend from "../hooks/useLossRatioTrend";
import Loader from "../../../shared/components/Loader/Loader";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";

/**
 * LossRatioTrendChart
 * Endpoint: /dashboard/loss-ratio-trend?months&end
 * Expected payload (best-effort):
 * [{ month: "2025-01", lossRatio: 0.2 }]
 */

export default function LossRatioTrendChart({ query }) {
  const { data, isLoading, isError, error, refetch } = useLossRatioTrend({
    months: query.months,
    end: query.end,
  });

  const rows = useMemo(() => {
    const raw = data?.items || data || [];
    if (!Array.isArray(raw)) return [];
    return raw.map((r) => ({
      month: r.month || r.period || r.label || "—",
      lossRatio: Number(r.lossRatio ?? r.value ?? r.ratio ?? 0) * 100,
    }));
  }, [data]);

  return (
    <Card title="Loss Ratio Trend" style={{ borderRadius: 12 }}>
      {isLoading ? <Loader text="Loading trend…" /> : null}
      {isError ? (
        <ErrorState
          title="Failed to load trend"
          error={error}
          onRetry={refetch}
        />
      ) : null}

      {!isLoading && !isError && rows.length === 0 ? (
        <Empty description="No data" />
      ) : null}

      {!isLoading && !isError && rows.length ? (
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer>
            <LineChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(v) => `${Number(v).toFixed(0)}%`} />
              <Tooltip formatter={(v) => `${Number(v).toFixed(2)}%`} />
              <Line
                type="monotone"
                dataKey="lossRatio"
                stroke="#52c41a"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : null}
    </Card>
  );
}
