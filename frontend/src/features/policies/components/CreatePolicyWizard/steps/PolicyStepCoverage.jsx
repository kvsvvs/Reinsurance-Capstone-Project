// src/features/policies/components/CreatePolicyWizard/steps/PolicyStepCoverage.jsx
"use strict";

import React, { useEffect } from "react";
import { Form, Typography } from "antd";
import CurrencyInput from "../../../../../shared/components/Form/CurrencyInput";

/**
 * Step 2: Coverage
 * - sumInsured >= 1
 * - premium >= 0
 * - retentionLimit >= 0
 */

function toNumberOrNull(v) {
  if (v === "" || v === undefined || v === null) return null;

  // if custom component returns an object like { value }
  if (typeof v === "object" && v !== null && "value" in v) {
    return toNumberOrNull(v.value);
  }

  if (typeof v === "number" && Number.isFinite(v)) return v;

  // handle formatted strings like "₹ 1,000"
  const cleaned = String(v).replace(/[^\d.-]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export default function PolicyStepCoverage({ value, onChange }) {
  const [form] = Form.useForm();

  // ✅ Keep form in sync when user goes back/forward between steps
  useEffect(() => {
    form.setFieldsValue(value);
  }, [value, form]);

  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 900 }}>
      <div>
        <Typography.Title level={5} style={{ margin: 0 }}>
          Coverage & Pricing
        </Typography.Title>
        <Typography.Text type="secondary">
          Enter financial terms used in underwriting and reinsurance
          calculations.
        </Typography.Text>
      </div>

      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        onValuesChange={(_c, all) => {
          const normalized = {
            ...all,
            sumInsured: toNumberOrNull(all.sumInsured),
            premium: toNumberOrNull(all.premium),
            retentionLimit: toNumberOrNull(all.retentionLimit),
          };

          // ✅ IMPORTANT: functional update to avoid stale `value`
          onChange((prev) => ({ ...prev, ...normalized }));
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0,1fr))",
            gap: 12,
          }}
        >
          <Form.Item
            name="sumInsured"
            label="Sum Insured"
            rules={[
              { required: true, message: "Sum insured is required" },
              {
                validator: (_, v) => {
                  const n = toNumberOrNull(v);
                  return n == null || n < 1
                    ? Promise.reject(new Error("Must be >= 1"))
                    : Promise.resolve();
                },
              },
            ]}
          >
            <CurrencyInput currency="₹" min={1} precision={0} />
          </Form.Item>

          <Form.Item
            name="premium"
            label="Premium"
            rules={[
              { required: true, message: "Premium is required" },
              {
                validator: (_, v) => {
                  const n = toNumberOrNull(v);
                  return n == null || n < 0
                    ? Promise.reject(new Error("Must be >= 0"))
                    : Promise.resolve();
                },
              },
            ]}
          >
            <CurrencyInput currency="₹" min={0} precision={0} />
          </Form.Item>

          <Form.Item
            name="retentionLimit"
            label="Retention Limit"
            rules={[
              { required: true, message: "Retention limit is required" },
              {
                validator: (_, v) => {
                  const n = toNumberOrNull(v);
                  return n == null || n < 0
                    ? Promise.reject(new Error("Must be >= 0"))
                    : Promise.resolve();
                },
              },
            ]}
          >
            <CurrencyInput currency="₹" min={0} precision={0} />
          </Form.Item>
        </div>
      </Form>
    </div>
  );
}
