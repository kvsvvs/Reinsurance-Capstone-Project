// src/features/claims/components/ClaimActionPanel.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Button, Divider, Input, Space, Typography } from "antd";
import CurrencyInput from "../../../shared/components/Form/CurrencyInput";
import usePermissions from "../../../shared/hooks/usePermissions";
import { PERMISSIONS } from "../../../shared/constants/permissions";
import {
  canApproveClaim,
  canRejectClaim,
  canReviewClaim,
  canSettleClaim,
} from "../../../shared/constants/claims";
import useReviewClaim from "../hooks/useReviewClaim";
import useApproveClaim from "../hooks/useApproveClaim";
import useRejectClaim from "../hooks/useRejectClaim";
import useSettleClaim from "../hooks/useSettleClaim";
import useConfirmDialog from "../../../shared/components/ConfirmDialog/useConfirmDialog";

/**
 * ClaimActionPanel
 * - Permission + status gated buttons
 * - Mirrors backend endpoints:
 *   /claims/:id/review {remarks?}
 *   /claims/:id/approve {approvedAmount, remarks?}
 *   /claims/:id/reject {reason?}
 *   /claims/:id/settle {remarks?}
 */

export default function ClaimActionPanel({ claim }) {
  const perms = usePermissions();
  const confirm = useConfirmDialog();

  const review = useReviewClaim();
  const approve = useApproveClaim();
  const reject = useRejectClaim();
  const settle = useSettleClaim();

  const status = claim?.status;

  const [remarks, setRemarks] = useState("");
  const [reason, setReason] = useState("");
  const [approvedAmount, setApprovedAmount] = useState(null);

  const canReview =
    perms.can(PERMISSIONS.CLAIMS_REVIEW) && canReviewClaim(status);
  const canApprove =
    perms.can(PERMISSIONS.CLAIMS_APPROVE) && canApproveClaim(status);
  const canReject =
    perms.can(PERMISSIONS.CLAIMS_REJECT) && canRejectClaim(status);
  const canSettle =
    perms.can(PERMISSIONS.CLAIMS_SETTLE) && canSettleClaim(status);

  const isBusy =
    review.isPending ||
    approve.isPending ||
    reject.isPending ||
    settle.isPending;

  const approveDisabled = useMemo(() => {
    if (!canApprove) return true;
    return approvedAmount == null || Number(approvedAmount) < 0;
  }, [canApprove, approvedAmount]);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Typography.Text type="secondary">
        Actions are enabled based on your permissions and the claim&apos;s
        current status.
      </Typography.Text>

      <Space wrap>
        {canReview ? (
          <Button
            type="primary"
            loading={review.isPending}
            disabled={isBusy}
            onClick={() => {
              confirm({
                title: "Move claim to review?",
                message: `Claim: ${claim.id}`,
                description: "This marks the claim as being actively reviewed.",
                onConfirm: async () =>
                  review.mutateAsync({
                    claimId: claim.id,
                    remarks: remarks || undefined,
                  }),
              });
            }}
          >
            Start Review
          </Button>
        ) : null}

        {canApprove ? (
          <Button
            type="primary"
            loading={approve.isPending}
            disabled={isBusy || approveDisabled}
            onClick={() => {
              confirm({
                title: "Approve claim?",
                message: `Claim: ${claim.id}`,
                description:
                  "Approval will record the approved amount and allow settlement.",
                onConfirm: async () =>
                  approve.mutateAsync({
                    claimId: claim.id,
                    approvedAmount: Number(approvedAmount),
                    remarks: remarks || undefined,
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
                title: "Reject claim?",
                message: `Claim: ${claim.id}`,
                description:
                  "Rejection records a reason and closes the workflow.",
                danger: true,
                onConfirm: async () =>
                  reject.mutateAsync({
                    claimId: claim.id,
                    reason: reason || undefined,
                  }),
              });
            }}
          >
            Reject
          </Button>
        ) : null}

        {canSettle ? (
          <Button
            loading={settle.isPending}
            disabled={isBusy}
            onClick={() => {
              confirm({
                title: "Settle claim?",
                message: `Claim: ${claim.id}`,
                description:
                  "Settlement marks the claim as completed in the workflow.",
                onConfirm: async () =>
                  settle.mutateAsync({
                    claimId: claim.id,
                    remarks: remarks || undefined,
                  }),
              });
            }}
          >
            Settle
          </Button>
        ) : null}
      </Space>

      <Divider style={{ margin: "8px 0" }} />

      <div style={{ display: "grid", gap: 8 }}>
        <div>
          <Typography.Text strong>Remarks (optional)</Typography.Text>
          <Input.TextArea
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Add notes for audit trail…"
          />
        </div>

        {canApprove ? (
          <div>
            <Typography.Text strong>Approved Amount</Typography.Text>
            <div style={{ marginTop: 6 }}>
              <CurrencyInput
                currency="₹"
                min={0}
                value={approvedAmount}
                onChange={(v) => setApprovedAmount(v)}
              />
            </div>
          </div>
        ) : null}

        {canReject ? (
          <div>
            <Typography.Text strong>
              Rejection Reason (optional)
            </Typography.Text>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason to reject…"
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
