// src/features/treaties/components/TreatyForm.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Button, Form, Input, Select, Space, Typography } from "antd";
import CurrencyInput from "../../../shared/components/Form/CurrencyInput";
import DateInput from "../../../shared/components/Form/DateInput";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";
import useCreateTreaty from "../hooks/useCreateTreaty";
import useUpdateTreaty from "../hooks/useUpdateTreaty";
import { createTreatySchema, updateTreatySchema } from "../treaties.schemas";
import { toast } from "../../../shared/components/Feedback/toast";

/**
 * TreatyForm
 * Create: POST /treaties
 * Update: PATCH /treaties/:treatyId
 *
 * Contract for GET treaty details isn't specified; for now, edit mode expects
 * parent to fetch and pass initialValues if you want prefill.
 */

export default function TreatyForm({ treatyId, initialValues }) {
  const [form] = Form.useForm();
  const create = useCreateTreaty();
  const update = useUpdateTreaty();
  const [error, setError] = useState(null);

  const isEdit = Boolean(treatyId);
  const busy = create.isPending || update.isPending;

  const defaultValues = useMemo(
    () => ({
      treatyName: "",
      treatyType: "QUOTA_SHARE",
      reinsurerId: "",
      status: "ACTIVE",
      applicableLOBs: [],
      sharePercentage: 0,

      retentionLimit: 0,
      treatyLimit: 0,

      effectiveFrom: null,
      effectiveTo: null,

      priority: 100,

      ...initialValues,
    }),
    [initialValues],
  );

  async function onFinish(values) {
    setError(null);

    // Coerce numbers
    const payload = {
      ...values,
      treatyName: String(values.treatyName || "").trim(),
      sharePercentage: Number(values.sharePercentage),
      retentionLimit: Number(values.retentionLimit),
      treatyLimit: Number(values.treatyLimit),
      priority: Number(values.priority),
      applicableLOBs: values.applicableLOBs || [],
    };

    const schema = isEdit ? updateTreatySchema : createTreatySchema;
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      const msg = parsed.error.errors?.[0]?.message || "Invalid treaty data";
      setError({ message: msg, code: "VALIDATION_ERROR" });
      return;
    }

    try {
      if (isEdit) {
        await update.mutateAsync({ treatyId, payload: parsed.data });
        toast.success("Treaty updated");
      } else {
        const res = await create.mutateAsync(parsed.data);
        toast.success("Treaty created");
        const newId = res?.id || res?.treatyId || res?.treaty?.id;
        window.location.assign(newId ? `/treaties/${newId}/edit` : "/treaties");
      }
    } catch (e) {
      setError(e);
    }
  }

  const treatyTypeOptions = useMemo(
    () => [
      { value: "QUOTA_SHARE", label: "QUOTA_SHARE" },
      { value: "SURPLUS", label: "SURPLUS" },
      { value: "XOL", label: "XOL" },
    ],
    [],
  );

  // ✅ Align with backend LINE_OF_BUSINESS_VALUES
  const lobOptions = useMemo(
    () => [
      { value: "PROPERTY", label: "PROPERTY" },
      { value: "MOTOR", label: "MOTOR" },
      { value: "HEALTH", label: "HEALTH" },
      { value: "LIFE", label: "LIFE" },
    ],
    [],
  );

  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 980 }}>
      {error ? (
        <ErrorState
          title="Treaty save failed"
          error={error}
          onRetry={() => form.submit()}
        />
      ) : null}

      <Form
        form={form}
        layout="vertical"
        initialValues={defaultValues}
        onFinish={onFinish}
        requiredMark={false}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0,1fr))",
            gap: 12,
          }}
        >
          <Form.Item
            name="treatyName"
            label="Treaty Name"
            rules={[
              { required: true, message: "treatyName is required" },
              {
                validator: (_, v) => {
                  const s = String(v || "").trim();
                  if (s.length < 2)
                    return Promise.reject(
                      new Error("Must be at least 2 chars"),
                    );
                  if (s.length > 200)
                    return Promise.reject(new Error("Must be <= 200 chars"));
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input placeholder="e.g. Motor QS 2026 - RGA" />
          </Form.Item>

          <Form.Item
            name="treatyType"
            label="Treaty Type"
            rules={[{ required: true }]}
          >
            <Select options={treatyTypeOptions} />
          </Form.Item>

          <Form.Item name="status" label="Status">
            <Select
              options={[
                { value: "ACTIVE", label: "ACTIVE" },
                { value: "INACTIVE", label: "INACTIVE" },
                { value: "EXPIRED", label: "EXPIRED" },
              ]}
            />
          </Form.Item>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0,1fr))",
            gap: 12,
          }}
        >
          <Form.Item
            name="reinsurerId"
            label="Reinsurer ID"
            rules={[{ required: true, message: "reinsurerId is required" }]}
          >
            <Input placeholder="Reinsurer identifier" />
          </Form.Item>

          <Form.Item
            name="priority"
            label="Priority"
            rules={[
              { required: true, message: "priority is required" },
              {
                validator: (_, v) => {
                  const n = Number(v);
                  if (!Number.isFinite(n))
                    return Promise.reject(new Error("Must be a number"));
                  if (n < 0) return Promise.reject(new Error("Must be >= 0"));
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input placeholder="Lower number = higher priority (default 100)" />
          </Form.Item>
        </div>

        <Form.Item
          name="applicableLOBs"
          label="Applicable LOBs"
          rules={[
            { required: true, message: "Select at least one LOB" },
            {
              validator: (_, v) =>
                Array.isArray(v) && v.length >= 1
                  ? Promise.resolve()
                  : Promise.reject(new Error("Select at least one LOB")),
            },
          ]}
        >
          <Select mode="multiple" allowClear options={lobOptions} />
        </Form.Item>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0,1fr))",
            gap: 12,
          }}
        >
          <Form.Item
            name="sharePercentage"
            label="Share Percentage"
            rules={[
              { required: true, message: "sharePercentage is required" },
              {
                validator: (_, v) => {
                  const n = Number(v);
                  if (!Number.isFinite(n))
                    return Promise.reject(new Error("Must be a number"));
                  if (n < 0 || n > 100)
                    return Promise.reject(
                      new Error("Must be between 0 and 100"),
                    );
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input placeholder="0..100" />
          </Form.Item>

          <Form.Item
            name="retentionLimit"
            label="Retention Limit"
            rules={[
              { required: true },
              {
                validator: (_, v) =>
                  Number(v) < 0
                    ? Promise.reject(new Error("Must be >= 0"))
                    : Promise.resolve(),
              },
            ]}
          >
            <CurrencyInput currency="₹" min={0} precision={0} />
          </Form.Item>

          <Form.Item
            name="treatyLimit"
            label="Treaty Limit"
            rules={[
              { required: true },
              {
                validator: (_, v) =>
                  Number(v) < 0
                    ? Promise.reject(new Error("Must be >= 0"))
                    : Promise.resolve(),
              },
            ]}
          >
            <CurrencyInput currency="₹" min={0} precision={0} />
          </Form.Item>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0,1fr))",
            gap: 12,
          }}
        >
          <Form.Item
            name="effectiveFrom"
            label="Effective From"
            rules={[{ required: true }]}
          >
            <DateInput />
          </Form.Item>
          <Form.Item
            name="effectiveTo"
            label="Effective To"
            rules={[{ required: true }]}
          >
            <DateInput minDate={form.getFieldValue("effectiveFrom")} />
          </Form.Item>
        </div>

        <Space>
          <Button type="primary" loading={busy} onClick={() => form.submit()}>
            {isEdit ? "Update Treaty" : "Create Treaty"}
          </Button>
          <Typography.Text type="secondary">
            Validations mirror backend contract and prevent out-of-range
            allocations.
          </Typography.Text>
        </Space>
      </Form>
    </div>
  );
}
