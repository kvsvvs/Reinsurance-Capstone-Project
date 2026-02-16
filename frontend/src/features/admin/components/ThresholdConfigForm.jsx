// src/features/admin/components/ThresholdConfigForm.jsx
"use strict";

import React, { useMemo } from "react";
import { Button, Form, InputNumber, Space, Typography } from "antd";
import { toast } from "../../../shared/components/Feedback/toast";
import useAdminConfig from "../hooks/useAdminConfig";

/**
 * ThresholdConfigForm
 * - Since backend endpoints are not in the provided contract, this component
 *   uses useAdminConfig() placeholder mutation.
 * - Replace mutationFn with your real admin endpoint later.
 */

export default function ThresholdConfigForm() {
  const [form] = Form.useForm();
  const admin = useAdminConfig();

  const initialValues = useMemo(
    () => ({
      fraudScoreThreshold: 80,
      maxClaimWithoutReview: 250000,
      maxDraftPolicyPremium: 0,
    }),
    [],
  );

  async function onFinish(values) {
    await admin.saveThresholds(values);
    toast.success("Thresholds saved (demo)");
  }

  return (
    <div style={{ display: "grid", gap: 10, maxWidth: 720 }}>
      <Typography.Text type="secondary">
        Demo form. Wire to backend admin endpoints when available.
      </Typography.Text>

      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
        onFinish={onFinish}
        requiredMark={false}
      >
        <Form.Item
          name="fraudScoreThreshold"
          label="Fraud Score Threshold"
          rules={[{ required: true }]}
        >
          <InputNumber min={0} max={100} style={{ width: 260 }} />
        </Form.Item>

        <Form.Item
          name="maxClaimWithoutReview"
          label="Max Claim Without Review"
          rules={[{ required: true }]}
        >
          <InputNumber min={0} style={{ width: 260 }} />
        </Form.Item>

        <Form.Item
          name="maxDraftPolicyPremium"
          label="Max Draft Policy Premium (optional rule)"
        >
          <InputNumber min={0} style={{ width: 260 }} />
        </Form.Item>

        <Space>
          <Button
            type="primary"
            loading={admin.isSaving}
            onClick={() => form.submit()}
          >
            Save
          </Button>
        </Space>
      </Form>
    </div>
  );
}
