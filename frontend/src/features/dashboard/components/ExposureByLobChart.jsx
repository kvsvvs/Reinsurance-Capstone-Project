// src/features/dashboard/components/ExposureByLobChart.jsx
"use strict";

import React, { useMemo } from "react";
import { Card, Empty } from "antd";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import useExposureByLob from "../hooks/useExposureByLob";
import Loader from "../../../shared/components/Loader/Loader";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";
import { formatMoney } from "../../../shared/utils/money";

/**
 * ExposureByLobChart
 * - bar chart
 * Expected response payload (best-effort):
 *   [{ lob: "PROPERTY", exposure: 12345 }]
 */

export default function ExposureByLobChart({ query }) {
  const { data, isLoading, isError, error, refetch } = useExposureByLob({
    status: query.status,
    asOf: query.asOf,
  });

  const rows = useMemo(() => {
    const raw = data?.items || data || [];
    if (!Array.isArray(raw)) return [];
    return raw.map((r) => ({
      lob: r.lob || r.lineOfBusiness || r.name || "UNKNOWN",
      exposure: Number(
        r.grossExposure ?? r.exposure ?? r.value ?? r.total ?? 0,
      ),
    }));
  }, [data]);

  return (
    <Card title="Exposure by LOB" style={{ borderRadius: 12 }}>
      {isLoading ? <Loader text="Loading exposure…" /> : null}
      {isError ? (
        <ErrorState
          title="Failed to load exposure"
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
            <BarChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="lob" />
              <YAxis
                tickFormatter={(v) => `${Math.round(Number(v) / 100000)}L`}
              />
              <Tooltip
                formatter={(v) =>
                  formatMoney(v, { currency: "₹", precision: 0 })
                }
              />
              <Bar dataKey="exposure" fill="#1677ff" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : null}
    </Card>
  );
}
