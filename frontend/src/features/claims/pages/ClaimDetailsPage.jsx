// src/features/claims/pages/ClaimDetailsPage.jsx
"use strict";

import React, { useMemo } from "react";
import { Card, Col, Divider, Row } from "antd";
import { useParams } from "react-router-dom";
import useClaimDetails from "../hooks/useClaimDetails";
import Loader from "../../../shared/components/Loader/Loader";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";
import ClaimStatusTimeline from "../components/ClaimStatusTimeline";
import ClaimActionPanel from "../components/ClaimActionPanel";
import ClaimNotes from "../components/ClaimNotes";
import ClaimDocuments from "../components/ClaimDocuments";

export default function ClaimDetailsPage() {
  const params = useParams();
  const claimId = params.claimId;

  const { data, isLoading, isError, error, refetch } = useClaimDetails(claimId);

  // ✅ backend returns { claim, policy }
  const claim = useMemo(() => data?.claim || null, [data]);
  const policy = useMemo(() => data?.policy || null, [data]);

  if (isLoading) return <Loader fullscreen text="Loading claim…" />;
  if (isError)
    return (
      <ErrorState
        title="Failed to load claim"
        error={error}
        onRetry={refetch}
      />
    );

  // Optional: if API succeeded but payload is missing
  if (!claim) {
    return (
      <ErrorState
        title="Claim not found"
        error={{ message: "No claim data returned by API" }}
        onRetry={refetch}
      />
    );
  }

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Row gutter={[12, 12]}>
        <Col xs={24} lg={14}>
          <Card title="Claim Timeline" style={{ borderRadius: 12 }}>
            <ClaimStatusTimeline claim={claim} policy={policy} />
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card title="Actions" style={{ borderRadius: 12 }}>
            <ClaimActionPanel claim={claim} policy={policy} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[12, 12]}>
        <Col xs={24} lg={14}>
          <Card title="Notes" style={{ borderRadius: 12 }}>
            <ClaimNotes claim={claim} policy={policy} />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="Documents" style={{ borderRadius: 12 }}>
            <ClaimDocuments claim={claim} policy={policy} />
          </Card>
        </Col>
      </Row>

      <Divider style={{ margin: 0 }} />
    </div>
  );
}
