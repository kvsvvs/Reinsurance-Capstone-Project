// src/features/policies/pages/PolicyDetailsPage.jsx
"use strict";

import React, { useMemo } from "react";
import { Card, Divider } from "antd";
import { useParams } from "react-router-dom";
import usePolicyDetails from "../hooks/usePolicyDetails";
import Loader from "../../../shared/components/Loader/Loader";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";
import PolicyDetailsHeader from "../components/PolicyDetailsHeader";
import PolicyActions from "../components/PolicyActions";
import PolicyHistoryTimeline from "../components/PolicyHistoryTimeline";

export default function PolicyDetailsPage() {
  const params = useParams();
  const policyId = params.policyId;

  const { data, isLoading, isError, error, refetch } =
    usePolicyDetails(policyId);

  const policy = useMemo(() => data?.policy || null, [data]);
  const allocation = useMemo(() => data?.allocation || null, [data]);

  if (isLoading) return <Loader fullscreen text="Loading policy…" />;

  if (isError) {
    return (
      <ErrorState
        title="Failed to load policy"
        error={error}
        onRetry={refetch}
      />
    );
  }

  // Optional: if API succeeded but payload is missing
  if (!policy) {
    return (
      <ErrorState
        title="Policy not found"
        error={{ message: "No policy data returned by API" }}
        onRetry={refetch}
      />
    );
  }

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <PolicyDetailsHeader policy={policy} />

      <Card style={{ borderRadius: 12 }}>
        <PolicyActions policy={policy} allocation={allocation} />
        <Divider />
        <PolicyHistoryTimeline policy={policy} allocation={allocation} />
      </Card>
    </div>
  );
}
