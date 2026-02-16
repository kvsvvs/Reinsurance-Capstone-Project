// src/features/reinsurance/components/RiskAllocationView.jsx
"use strict";

import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Divider,
  Progress,
  Row,
  Space,
  Statistic,
  Switch,
  Table,
  Tag,
  Tooltip,
  Typography,
  Empty,
} from "antd";
import dayjs from "dayjs";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  Legend,
} from "recharts";

import usePolicyAllocation from "../hooks/usePolicyAllocation";
import useCalculateAllocations from "../hooks/useCalculateAllocations";
import useRecalculatePolicy from "../hooks/useRecalculatePolicy";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";
import Loader from "../../../shared/components/Loader/Loader";
import usePermissions from "../../../shared/hooks/usePermissions";
import { PERMISSIONS } from "../../../shared/constants/permissions";
import { formatMoney } from "../../../shared/utils/money";

const COLORS = [
  "#1677ff",
  "#52c41a",
  "#faad14",
  "#eb2f96",
  "#13c2c2",
  "#722ed1",
  "#f5222d",
];

function money(v) {
  return formatMoney(Number(v || 0), { currency: "₹", precision: 0 });
}

function basisTag(basis) {
  const b = String(basis || "").toUpperCase();
  if (b === "GROSS_QUOTA") return <Tag color="blue">GROSS QUOTA</Tag>;
  if (b === "SURPLUS_BAND") return <Tag color="purple">SURPLUS BAND</Tag>;
  return <Tag>{basis || "—"}</Tag>;
}

function statusTag(status) {
  const s = String(status || "").toUpperCase();
  if (s === "ACTIVE") return <Tag color="green">ACTIVE</Tag>;
  if (s === "DRAFT") return <Tag color="default">DRAFT</Tag>;
  if (s === "SUBMITTED") return <Tag color="gold">SUBMITTED</Tag>;
  if (s === "APPROVED") return <Tag color="cyan">APPROVED</Tag>;
  if (s === "REJECTED") return <Tag color="red">REJECTED</Tag>;
  return <Tag>{status || "—"}</Tag>;
}

export default function RiskAllocationView({ policyId, endorsementVersion }) {
  const perms = usePermissions();

  const [asOf, setAsOf] = useState(null);
  const [persist, setPersist] = useState(false);

  const { data, isLoading, isError, error, refetch } = usePolicyAllocation({
    policyId,
    endorsementVersion,
  });

  const calculate = useCalculateAllocations();
  const recalc = useRecalculatePolicy();

  const busy = isLoading || calculate.isPending || recalc.isPending;

  // ✅ Robust unwrapping: supports either
  // 1) already unwrapped payload: { policy, snapshot, allocations... }
  // 2) axios-style: { success, data: { policy, snapshot, ... } }
  const payload = useMemo(() => {
    if (!data) return null;
    if (data?.policy || data?.snapshot || data?.allocations) return data;
    if (data?.data?.policy || data?.data?.snapshot || data?.data?.allocations)
      return data.data;
    return data;
  }, [data]);

  const model = useMemo(() => {
    const p = payload || {};
    const policy = p.policy || null;
    const snap = p.snapshot || null;
    const allocations = Array.isArray(p.allocations) ? p.allocations : [];
    const validation = p.validation || { errors: [], warnings: [] };
    const explainability = p.explainability || {
      consideredTreaties: [],
      notes: [],
    };
    const meta = p.meta || null;

    const gross = Number(
      snap?.grossExposure ?? policy?.exposureAmount ?? policy?.sumInsured ?? 0,
    );
    const retained = Number(snap?.retainedAmount ?? 0);
    const ceded = Number(snap?.cededAmount ?? 0);

    const retainedPct = Number.isFinite(Number(snap?.retainedPercent))
      ? Number(snap.retainedPercent)
      : gross > 0
        ? (retained / gross) * 100
        : 0;
    const cededPct = Number.isFinite(Number(snap?.cededPercent))
      ? Number(snap.cededPercent)
      : gross > 0
        ? (ceded / gross) * 100
        : 0;

    // Pie: Retained + each reinsurer share
    const reinsurerSlices = allocations
      .filter((a) => Number(a?.allocatedAmount || 0) > 0)
      .map((a) => ({
        key: a?.reinsurer?.id || a?.reinsurerId || a?.treatyId,
        name: a?.reinsurer?.name
          ? `${a.reinsurer.name}${a.reinsurer.code ? ` (${a.reinsurer.code})` : ""}`
          : a?.reinsurerId || "UNKNOWN",
        value: Number(a?.allocatedAmount || 0),
      }));

    const pieData = [
      {
        key: "retained",
        name: "Retained (Company)",
        value: Math.max(0, retained),
      },
      ...reinsurerSlices,
    ].filter((x) => Number(x.value) > 0);

    return {
      policy,
      snap,
      allocations,
      validation,
      explainability,
      meta,
      gross,
      retained,
      ceded,
      retainedPct,
      cededPct,
      pieData,
    };
  }, [payload]);

  const canRecalc = perms.can(PERMISSIONS.ALLOCATION_RECALCULATE);
  const canCalc = perms.can(PERMISSIONS.ALLOCATION_RECALCULATE);

  if (!policyId) {
    return (
      <Card style={{ borderRadius: 14 }}>
        <Typography.Text type="secondary">
          Enter a Policy ID to view allocation.
        </Typography.Text>
      </Card>
    );
  }

  if (busy && !payload) return <Loader text="Loading allocation…" />;

  if (isError) {
    return (
      <Card style={{ borderRadius: 14 }}>
        <ErrorState
          title="Failed to load allocation"
          error={error}
          onRetry={refetch}
        />
      </Card>
    );
  }

  const columns = [
    {
      title: "Reinsurer",
      key: "reinsurer",
      render: (_, r) => {
        const name = r?.reinsurer?.name || "Unknown reinsurer";
        const code = r?.reinsurer?.code ? ` (${r.reinsurer.code})` : "";
        return (
          <div style={{ display: "grid" }}>
            <Typography.Text strong>
              {name}
              {code}
            </Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {[
                r?.reinsurer?.rating ? `Rating: ${r.reinsurer.rating}` : null,
                r?.reinsurer?.country
                  ? `Country: ${r.reinsurer.country}`
                  : null,
                r?.reinsurer?.status ? `Status: ${r.reinsurer.status}` : null,
              ]
                .filter(Boolean)
                .join(" • ")}
            </Typography.Text>
          </div>
        );
      },
    },
    {
      title: "Treaty",
      dataIndex: "treatyId",
      key: "treatyId",
      render: (v) => (
        <Typography.Text code style={{ fontSize: 12 }}>
          {v || "—"}
        </Typography.Text>
      ),
    },
    {
      title: "Basis",
      dataIndex: "basis",
      key: "basis",
      render: (v) => basisTag(v),
    },
    {
      title: "Allocated",
      key: "allocated",
      align: "right",
      render: (_, r) => (
        <div style={{ display: "grid", justifyItems: "end" }}>
          <Typography.Text strong>{money(r?.allocatedAmount)}</Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {Number(r?.allocatedPercentage || 0).toFixed(4)}%
          </Typography.Text>
        </div>
      ),
    },
  ];

  const hasSnapshot = Boolean(model.snap);
  const hasData = hasSnapshot || model.allocations.length > 0;

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {/* Header + actions */}
      <Card style={{ borderRadius: 14, boxShadow: "0 1px 0 rgba(0,0,0,0.04)" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
            alignItems: "flex-start",
          }}
        >
          <div style={{ display: "grid", gap: 6 }}>
            <Typography.Title level={4} style={{ margin: 0 }}>
              Risk Allocation
            </Typography.Title>
            <Space wrap>
              <Typography.Text type="secondary">
                Policy:&nbsp;
                <Typography.Text code>
                  {model.policy?.policyNumber || policyId}
                </Typography.Text>
              </Typography.Text>
              {model.meta?.endorsementVersion !== undefined ? (
                <Tag color="geekblue">EV {model.meta.endorsementVersion}</Tag>
              ) : endorsementVersion !== undefined &&
                endorsementVersion !== null ? (
                <Tag color="geekblue">EV {endorsementVersion}</Tag>
              ) : null}
              {model.policy?.status ? statusTag(model.policy.status) : null}
              {model.policy?.lineOfBusiness ? (
                <Tag>{model.policy.lineOfBusiness}</Tag>
              ) : null}
              {model.policy?.riskCategory ? (
                <Tag color="gold">{model.policy.riskCategory}</Tag>
              ) : null}
            </Space>

            {model.policy ? (
              <Typography.Text type="secondary">
                {model.policy.insuredName} • {model.policy.insuredType}
              </Typography.Text>
            ) : null}
          </div>

          <Space wrap align="center">
            <DatePicker
              allowClear
              placeholder="As Of (optional)"
              value={asOf ? dayjs(asOf) : null}
              onChange={(d) => setAsOf(d ? d.toDate() : null)}
              style={{ width: 190 }}
            />

            <Tooltip title="Save snapshot to DB (if supported by backend)">
              <Space>
                <Typography.Text type="secondary">Persist</Typography.Text>
                <Switch
                  checked={persist}
                  onChange={setPersist}
                  disabled={!canCalc}
                />
              </Space>
            </Tooltip>

            <Button
              disabled={!canCalc || calculate.isPending}
              loading={calculate.isPending}
              onClick={async () => {
                await calculate.mutateAsync({
                  policyId,
                  persist,
                  asOf: asOf ? asOf.toISOString() : undefined,
                });
                refetch();
              }}
            >
              Calculate
            </Button>

            <Button
              type="primary"
              disabled={!canRecalc || recalc.isPending}
              loading={recalc.isPending}
              onClick={async () => {
                await recalc.mutateAsync({
                  policyId,
                  asOf: asOf ? asOf.toISOString() : undefined,
                });
                refetch();
              }}
            >
              Recalculate
            </Button>

            <Button onClick={() => refetch()} disabled={busy}>
              Refresh
            </Button>
          </Space>
        </div>

        <Divider style={{ margin: "12px 0" }} />

        {/* Policy details */}
        {model.policy ? (
          <Descriptions size="small" column={{ xs: 1, sm: 2, md: 3, lg: 3 }}>
            <Descriptions.Item label="Effective">
              {model.policy.effectiveFrom
                ? dayjs(model.policy.effectiveFrom).format("DD MMM YYYY")
                : "—"}
              {"  →  "}
              {model.policy.effectiveTo
                ? dayjs(model.policy.effectiveTo).format("DD MMM YYYY")
                : "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Sum Insured">
              {money(model.policy.sumInsured)}
            </Descriptions.Item>
            <Descriptions.Item label="Premium">
              {money(model.policy.premium)}
            </Descriptions.Item>
            <Descriptions.Item label="Retention Limit">
              {money(model.policy.retentionLimit)}
            </Descriptions.Item>
            <Descriptions.Item label="Exposure Amount">
              {money(model.policy.exposureAmount)}
            </Descriptions.Item>
            <Descriptions.Item label="Policy ID">
              <Typography.Text code style={{ fontSize: 12 }}>
                {model.policy.id}
              </Typography.Text>
            </Descriptions.Item>
          </Descriptions>
        ) : null}
      </Card>

      {/* Validation */}
      {model.validation?.errors?.length ||
      model.validation?.warnings?.length ? (
        <Card style={{ borderRadius: 14 }}>
          <Space direction="vertical" style={{ width: "100%" }} size={10}>
            {Array.isArray(model.validation.errors) &&
            model.validation.errors.length ? (
              <Alert
                type="error"
                showIcon
                message="Allocation Errors"
                description={
                  <ul style={{ margin: 0, paddingLeft: 18 }}>
                    {model.validation.errors.map((e, idx) => (
                      <li key={idx}>{String(e)}</li>
                    ))}
                  </ul>
                }
              />
            ) : null}

            {Array.isArray(model.validation.warnings) &&
            model.validation.warnings.length ? (
              <Alert
                type="warning"
                showIcon
                message="Allocation Warnings"
                description={
                  <ul style={{ margin: 0, paddingLeft: 18 }}>
                    {model.validation.warnings.map((w, idx) => (
                      <li key={idx}>{String(w)}</li>
                    ))}
                  </ul>
                }
              />
            ) : null}
          </Space>
        </Card>
      ) : null}

      {/* KPIs + Visualization */}
      <Row gutter={[12, 12]}>
        <Col xs={24} md={12} lg={8}>
          <Card style={{ borderRadius: 14 }}>
            <Statistic
              title="Gross Exposure"
              value={money(model.gross)}
              valueStyle={{ fontWeight: 900 }}
            />
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              Basis: exposure amount / sum insured
            </Typography.Text>
          </Card>
        </Col>

        <Col xs={24} md={12} lg={8}>
          <Card style={{ borderRadius: 14 }}>
            <Statistic
              title="Retained (Company)"
              value={money(model.retained)}
              valueStyle={{ fontWeight: 900 }}
            />
            <div style={{ marginTop: 8 }}>
              <Progress
                percent={Number(model.retainedPct || 0)}
                showInfo
                strokeColor="#52c41a"
                trailColor="#f0f0f0"
              />
            </div>
          </Card>
        </Col>

        <Col xs={24} md={12} lg={8}>
          <Card style={{ borderRadius: 14 }}>
            <Statistic
              title="Ceded (Reinsured)"
              value={money(model.ceded)}
              valueStyle={{ fontWeight: 900 }}
            />
            <div style={{ marginTop: 8 }}>
              <Progress
                percent={Number(model.cededPct || 0)}
                showInfo
                strokeColor="#1677ff"
                trailColor="#f0f0f0"
              />
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            style={{ borderRadius: 14, height: "100%" }}
            title="Risk Split (Retained vs Reinsurers)"
            extra={
              model.snap?.calculatedAt ? (
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  Calculated:{" "}
                  {dayjs(model.snap.calculatedAt).format("DD MMM YYYY, HH:mm")}
                </Typography.Text>
              ) : null
            }
          >
            {!hasData ? (
              <Empty description="No allocation snapshot yet. Click Calculate/Recalculate." />
            ) : (
              <div style={{ width: "100%", height: 320 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={model.pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={72}
                      outerRadius={120}
                      paddingAngle={2}
                    >
                      {model.pieData.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      formatter={(v) => money(v)}
                      labelFormatter={(label) => String(label)}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            style={{ borderRadius: 14, height: "100%" }}
            title="Snapshot Metadata"
          >
            <Descriptions size="small" column={1}>
              <Descriptions.Item label="Snapshot ID">
                <Typography.Text code style={{ fontSize: 12 }}>
                  {model.snap?.id || "—"}
                </Typography.Text>
              </Descriptions.Item>
              <Descriptions.Item label="Policy ID">
                <Typography.Text code style={{ fontSize: 12 }}>
                  {model.snap?.policyId || model.policy?.id || policyId}
                </Typography.Text>
              </Descriptions.Item>
              <Descriptions.Item label="Endorsement Version">
                {model.snap?.endorsementVersion ??
                  model.meta?.endorsementVersion ??
                  "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Calculated By">
                <Typography.Text code style={{ fontSize: 12 }}>
                  {model.snap?.calculatedBy || "—"}
                </Typography.Text>
              </Descriptions.Item>
              <Descriptions.Item label="Meta">
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {model.meta ? JSON.stringify(model.meta) : "—"}
                </Typography.Text>
              </Descriptions.Item>
            </Descriptions>

            <Divider style={{ margin: "10px 0" }} />

            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              Tip: If ceded is tiny (like 0.2%), it usually means either the
              treaty share is small or a treaty limit capped the ceded amount.
            </Typography.Text>
          </Card>
        </Col>
      </Row>

      {/* Allocations Table */}
      <Card style={{ borderRadius: 14 }} title="Allocations">
        <Table
          rowKey={(r) =>
            `${r.reinsurerId || "x"}-${r.treatyId || "y"}-${r.basis || "b"}`
          }
          columns={columns}
          dataSource={model.allocations || []}
          loading={busy}
          pagination={{ pageSize: 8, showSizeChanger: false }}
          locale={{
            emptyText: hasSnapshot ? "No allocations rows" : "No snapshot yet",
          }}
        />
      </Card>

      {/* Explainability */}
      <Card style={{ borderRadius: 14 }} title="Explainability">
        <Space direction="vertical" style={{ width: "100%" }} size={10}>
          {Array.isArray(model.explainability?.notes) &&
          model.explainability.notes.length ? (
            <Alert
              type="info"
              showIcon
              message="Notes"
              description={
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {model.explainability.notes.map((n, idx) => (
                    <li key={idx}>{String(n)}</li>
                  ))}
                </ul>
              }
            />
          ) : (
            <Typography.Text type="secondary">
              No explainability notes returned.
            </Typography.Text>
          )}

          <div>
            <Typography.Text type="secondary">
              Considered Treaties (raw)
            </Typography.Text>
            <pre
              style={{
                marginTop: 6,
                background: "#0b1020",
                color: "#e6edf3",
                padding: 12,
                borderRadius: 12,
                overflow: "auto",
                fontSize: 12,
              }}
            >
              {JSON.stringify(
                model.explainability?.consideredTreaties || [],
                null,
                2,
              )}
            </pre>
          </div>
        </Space>
      </Card>
    </div>
  );
}
