// src/features/dashboard/components/ClaimsRatioKpi.jsx
"use strict";

import React, { useMemo } from "react";
import { Card, Statistic, Typography } from "antd";
import useClaimsRatio from "../hooks/useClaimsRatio";
import Loader from "../../../shared/components/Loader/Loader";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";

/**
 * ClaimsRatioKpi
 * Backend payload:
 * { success:true, data:{ data:{...}, meta:{...} } }
 */

export default function ClaimsRatioKpi({ query }) {
  const { data, isLoading, isError, error, refetch } = useClaimsRatio({
    asOf: query.asOf,
    from: query.from,
    to: query.to,
  });

  const model = useMemo(() => {
    // supports either:
    // 1) raw axios response: { success, data: { data, meta } }
    // 2) already-unwrapped: { data, meta } or just { ...metrics }
    const root = data?.data?.data
      ? data.data.data
      : data?.data
        ? data.data
        : data;

    const metrics =
      root?.data &&
      (root?.data?.ratio !== undefined || root?.data?.percent !== undefined)
        ? root.data
        : root;

    const meta = root?.meta || data?.data?.meta || data?.meta || null;

    return {
      // main KPIs
      ratio: Number(metrics?.ratio ?? metrics?.claimsRatio ?? 0),
      percent: Number(
        metrics?.percent ?? (metrics?.ratio ?? metrics?.claimsRatio ?? 0) * 100,
      ),

      // totals
      totalClaims: Number(
        metrics?.totalClaims ?? metrics?.claimsTotal ?? metrics?.claims ?? 0,
      ),
      totalPremium: Number(
        metrics?.totalPremium ?? metrics?.premiumTotal ?? metrics?.premium ?? 0,
      ),

      // counts
      claimCount: Number(metrics?.claimCount ?? 0),
      policyCount: Number(metrics?.policyCount ?? 0),

      // meta
      meta,
    };
  }, [data]);

  return (
    <Card title="Claims Ratio" style={{ borderRadius: 12 }}>
      {isLoading ? <Loader text="Loading KPI…" /> : null}
      {isError ? (
        <ErrorState
          title="Failed to load KPI"
          error={error}
          onRetry={refetch}
        />
      ) : null}

      {!isLoading && !isError ? (
        <div style={{ display: "grid", gap: 10 }}>
          <Statistic
            value={model.percent.toFixed(2)}
            suffix="%"
            valueStyle={{ fontWeight: 800 }}
          />

          <div style={{ display: "grid", gap: 4 }}>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              Total Premium: ₹{model.totalPremium.toLocaleString("en-IN")}
            </Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              Total Claims: ₹{model.totalClaims.toLocaleString("en-IN")}
            </Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              Policy Count: {model.policyCount.toLocaleString("en-IN")} • Claim
              Count: {model.claimCount.toLocaleString("en-IN")}
            </Typography.Text>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
