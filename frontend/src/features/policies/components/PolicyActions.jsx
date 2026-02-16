// src/features/policies/components/PolicyActions.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Button, DatePicker, Divider, Input, Space, Typography } from "antd";
import useConfirmDialog from "../../../shared/components/ConfirmDialog/useConfirmDialog";
import usePermissions from "../../../shared/hooks/usePermissions";
import { PERMISSIONS } from "../../../shared/constants/permissions";
import {
  canApprovePolicy,
  canEndorsePolicy,
  canRejectPolicy,
  canSubmitPolicy,
  POLICY_STATUS,
} from "../../../shared/constants/policy";
import useSubmitPolicy from "../hooks/useSubmitPolicy";
import useApprovePolicy from "../hooks/useApprovePolicy";
import useRejectPolicy from "../hooks/useRejectPolicy";
import useEndorsePolicy from "../hooks/useEndorsePolicy";
import CurrencyInput from "../../../shared/components/Form/CurrencyInput";
import dayjs from "dayjs";

/**
 * PolicyActions
 * - Role/permission gated
 * - Also gated by current policy.status (workflow)
 * - Endorsement panel supports only allowed fields (validated in schema)
 */

export default function PolicyActions({ policy }) {
  const perms = usePermissions();
  const confirm = useConfirmDialog();

  const submit = useSubmitPolicy();
  const approve = useApprovePolicy();
  const reject = useRejectPolicy();
  const endorse = useEndorsePolicy();

  const [rejectReason, setRejectReason] = useState("");
  const [endorsement, setEndorsement] = useState({
    sumInsured: null,
    premium: null,
    retentionLimit: null,
    riskCategory: undefined,
    effectiveTo: null,
  });

  const status = policy?.status;

  const canSubmit =
    perms.can(PERMISSIONS.POLICIES_SUBMIT) && canSubmitPolicy(status);
  const canApprove =
    perms.can(PERMISSIONS.POLICIES_APPROVE) && canApprovePolicy(status);
  const canReject =
    perms.can(PERMISSIONS.POLICIES_REJECT) && canRejectPolicy(status);
  const canEndorse =
    perms.can(PERMISSIONS.POLICIES_ENDORSE) && canEndorsePolicy(status);

  const isBusy =
    submit.isPending ||
    approve.isPending ||
    reject.isPending ||
    endorse.isPending;

  const endorseDisabled = useMemo(() => {
    // require at least one field
    const hasAny =
      endorsement.sumInsured != null ||
      endorsement.premium != null ||
      endorsement.retentionLimit != null ||
      Boolean(endorsement.riskCategory) ||
      Boolean(endorsement.effectiveTo);
    return !hasAny;
  }, [endorsement]);

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div>
        <Typography.Title level={5} style={{ margin: 0 }}>
          Workflow Actions
        </Typography.Title>
        <Typography.Text type="secondary">
          Actions are enabled based on your permissions and policy state.
        </Typography.Text>
      </div>

      <Space wrap>
        {canSubmit ? (
          <Button
            type="primary"
            loading={submit.isPending}
            disabled={isBusy}
            onClick={() => {
              confirm({
                title: "Submit policy for approval?",
                message: `Policy: ${policy.policyNumber || policy.id}`,
                description:
                  "Once submitted, the policy draft is locked until approved/rejected.",
                onConfirm: async () =>
                  submit.mutateAsync({ policyId: policy.id }),
              });
            }}
          >
            Submit
          </Button>
        ) : null}

        {canApprove ? (
          <Button
            type="primary"
            loading={approve.isPending}
            disabled={isBusy}
            onClick={() => {
              confirm({
                title: "Approve policy?",
                message: `Policy: ${policy.policyNumber || policy.id}`,
                description:
                  "Approving will finalize underwriting and enable downstream reinsurance allocation.",
                onConfirm: async () =>
                  approve.mutateAsync({
                    policyId: policy.id,
                    allocationAsOf: null,
                  }),
              });
            }}
          >
            Approve
          </Button>
        ) : null}

        {canReject ? (
          <Button
            danger
            loading={reject.isPending}
            disabled={isBusy}
            onClick={() => {
              confirm({
                title: "Reject policy?",
                message: "Please confirm rejection.",
                description:
                  "Rejection will require a new draft or correction workflow.",
                danger: true,
                onConfirm: async () =>
                  reject.mutateAsync({
                    policyId: policy.id,
                    reason: rejectReason || undefined,
                  }),
              });
            }}
          >
            Reject
          </Button>
        ) : null}
      </Space>

      {canReject ? (
        <div style={{ maxWidth: 520 }}>
          <Input.TextArea
            rows={2}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Optional rejection reason…"
          />
        </div>
      ) : null}

      <Divider style={{ margin: "10px 0" }} />

      <div style={{ display: "grid", gap: 8 }}>
        <Typography.Title level={5} style={{ margin: 0 }}>
          Endorsement
        </Typography.Title>
        <Typography.Text type="secondary">
          Endorsements can update only: <code>sumInsured</code>,{" "}
          <code>premium</code>, <code>retentionLimit</code>,{" "}
          <code>riskCategory</code>, <code>effectiveTo</code>.
        </Typography.Text>

        {!canEndorse ? (
          <Typography.Text type="secondary">
            Endorsement actions are unavailable for this policy status{" "}
            <code>{status || "UNKNOWN"}</code> or your permissions.
          </Typography.Text>
        ) : (
          <div style={{ display: "grid", gap: 10, maxWidth: 720 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0,1fr))",
                gap: 10,
              }}
            >
              <div>
                <Typography.Text type="secondary">Sum Insured</Typography.Text>
                <CurrencyInput
                  currency="₹"
                  min={1}
                  value={endorsement.sumInsured}
                  onChange={(v) =>
                    setEndorsement((s) => ({ ...s, sumInsured: v }))
                  }
                />
              </div>

              <div>
                <Typography.Text type="secondary">Premium</Typography.Text>
                <CurrencyInput
                  currency="₹"
                  min={0}
                  value={endorsement.premium}
                  onChange={(v) =>
                    setEndorsement((s) => ({ ...s, premium: v }))
                  }
                />
              </div>

              <div>
                <Typography.Text type="secondary">
                  Retention Limit
                </Typography.Text>
                <CurrencyInput
                  currency="₹"
                  min={0}
                  value={endorsement.retentionLimit}
                  onChange={(v) =>
                    setEndorsement((s) => ({ ...s, retentionLimit: v }))
                  }
                />
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0,1fr))",
                gap: 10,
              }}
            >
              <div>
                <Typography.Text type="secondary">
                  Risk Category
                </Typography.Text>
                <select
                  value={endorsement.riskCategory || ""}
                  onChange={(e) =>
                    setEndorsement((s) => ({
                      ...s,
                      riskCategory: e.target.value || undefined,
                    }))
                  }
                  style={{
                    width: "100%",
                    height: 34,
                    borderRadius: 8,
                    border: "1px solid rgba(0,0,0,0.15)",
                    paddingInline: 10,
                  }}
                >
                  <option value="">(no change)</option>
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>

              <div>
                <Typography.Text type="secondary">Effective To</Typography.Text>
                <DatePicker
                  style={{ width: "100%" }}
                  value={
                    endorsement.effectiveTo
                      ? dayjs(endorsement.effectiveTo)
                      : null
                  }
                  onChange={(d) =>
                    setEndorsement((s) => ({
                      ...s,
                      effectiveTo: d ? d.toISOString() : null,
                    }))
                  }
                />
              </div>
            </div>

            <Space>
              <Button
                type="primary"
                loading={endorse.isPending}
                disabled={isBusy || endorseDisabled}
                onClick={() => {
                  confirm({
                    title: "Apply endorsement?",
                    message: `Policy: ${policy.policyNumber || policy.id}`,
                    description:
                      "This will create a new endorsement version on the policy.",
                    onConfirm: async () =>
                      endorse.mutateAsync({
                        policyId: policy.id,
                        payload: cleanEndorsementPayload(endorsement),
                      }),
                  });
                }}
              >
                Endorse
              </Button>

              <Button
                disabled={isBusy}
                onClick={() =>
                  setEndorsement({
                    sumInsured: null,
                    premium: null,
                    retentionLimit: null,
                    riskCategory: undefined,
                    effectiveTo: null,
                  })
                }
              >
                Reset
              </Button>
            </Space>
          </div>
        )}
      </div>

      {status === POLICY_STATUS.DRAFT ? (
        <Typography.Text type="secondary">
          Tip: Draft policies can be edited from the wizard, then submitted when
          ready.
        </Typography.Text>
      ) : null}
    </div>
  );
}

function cleanEndorsementPayload(s) {
  const payload = {};
  if (s.sumInsured != null) payload.sumInsured = s.sumInsured;
  if (s.premium != null) payload.premium = s.premium;
  if (s.retentionLimit != null) payload.retentionLimit = s.retentionLimit;
  if (s.riskCategory) payload.riskCategory = s.riskCategory;
  if (s.effectiveTo) payload.effectiveTo = s.effectiveTo;
  return payload;
}
