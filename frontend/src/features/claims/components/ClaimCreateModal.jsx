// src/features/claims/components/ClaimCreateModal.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Button, Drawer, Form, Input, Space, Typography } from "antd";
import DateInput from "../../../shared/components/Form/DateInput";
import CurrencyInput from "../../../shared/components/Form/CurrencyInput";
import useSubmitClaim from "../hooks/useSubmitClaim";
import { createClaimSchema } from "../claims.schemas";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";

/**
 * ClaimCreateModal
 * Endpoint: POST /claims
 * Body: { policyId, claimAmount, incidentDate, reportedDate, remarks? }
 */

export default function ClaimCreateModal({ open, onClose }) {
  const [form] = Form.useForm();
  const submit = useSubmitClaim();
  const [error, setError] = useState(null);

  const initialValues = useMemo(
    () => ({
      policyId: "",
      claimAmount: null,
      incidentDate: null,
      reportedDate: null,
      remarks: "",
    }),
    [],
  );

  async function onFinish(values) {
    setError(null);

    // Coerce numeric
    const payload = {
      ...values,
      claimAmount:
        values.claimAmount == null ? null : Number(values.claimAmount),
    };

    const parsed = createClaimSchema.safeParse(payload);
    if (!parsed.success) {
      setError({
        message: parsed.error.errors?.[0]?.message || "Invalid input",
        code: "VALIDATION_ERROR",
      });
      return;
    }

    try {
      await submit.mutateAsync(parsed.data);
      form.resetFields();
      onClose?.();
    } catch (e) {
      setError(e);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Create Claim"
      width={520}
      destroyOnClose
      extra={
        <Space>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="primary"
            loading={submit.isPending}
            onClick={() => form.submit()}
          >
            Create
          </Button>
        </Space>
      }
    >
      {error ? (
        <ErrorState
          title="Create claim failed"
          error={error}
          onRetry={() => form.submit()}
        />
      ) : null}

      <Typography.Paragraph type="secondary">
        Ensure policy ID is valid and dates are accurate for compliance.
      </Typography.Paragraph>

      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
        onFinish={onFinish}
        requiredMark={false}
      >
        <Form.Item
          name="policyId"
          label="Policy ID"
          rules={[{ required: true, message: "Policy ID is required" }]}
        >
          <Input placeholder="Policy identifier" />
        </Form.Item>

        <Form.Item
          name="claimAmount"
          label="Claim Amount"
          rules={[
            { required: true, message: "Claim amount is required" },
            {
              validator: (_, v) =>
                v == null || Number(v) < 0
                  ? Promise.reject(new Error("Must be >= 0"))
                  : Promise.resolve(),
            },
          ]}
        >
          <CurrencyInput currency="₹" min={0} precision={0} />
        </Form.Item>

        <Form.Item
          name="incidentDate"
          label="Incident Date"
          rules={[{ required: true }]}
        >
          <DateInput />
        </Form.Item>

        <Form.Item
          name="reportedDate"
          label="Reported Date"
          rules={[{ required: true }]}
        >
          <DateInput />
        </Form.Item>

        <Form.Item name="remarks" label="Remarks (optional)">
          <Input.TextArea rows={3} placeholder="Any additional remarks…" />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
