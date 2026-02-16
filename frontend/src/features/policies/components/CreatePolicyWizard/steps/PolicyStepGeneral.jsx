// src/features/policies/components/CreatePolicyWizard/steps/PolicyStepGeneral.jsx
"use strict";

import React, { useMemo } from "react";
import { Form, Input, Select, Typography } from "antd";
import DateInput from "../../../../../shared/components/Form/DateInput";

/**
 * Step 1: General
 * Validations mirrored in Zod schema; AntD rules give UX feedback.
 */

export default function PolicyStepGeneral({ value, onChange }) {
  const [form] = Form.useForm();

  const insuredTypeOptions = useMemo(
    () => [
      { value: "INDIVIDUAL", label: "INDIVIDUAL" },
      { value: "CORPORATE", label: "CORPORATE" },
    ],
    [],
  );

  const lobOptions = useMemo(
    () => [
      { value: "PROPERTY", label: "PROPERTY" },
      { value: "MARINE", label: "MARINE" },
      { value: "MOTOR", label: "MOTOR" },
      { value: "HEALTH", label: "HEALTH" },
      { value: "LIABILITY", label: "LIABILITY" },
      { value: "ENGINEERING", label: "ENGINEERING" },
    ],
    [],
  );

  const riskOptions = useMemo(
    () => [
      { value: "LOW", label: "LOW" },
      { value: "MEDIUM", label: "MEDIUM" },
      { value: "HIGH", label: "HIGH" },
    ],
    [],
  );

  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 900 }}>
      <div>
        <Typography.Title level={5} style={{ margin: 0 }}>
          General Information
        </Typography.Title>
        <Typography.Text type="secondary">
          Capture insured and policy classification metadata.
        </Typography.Text>
      </div>

      <Form
        form={form}
        layout="vertical"
        initialValues={value}
        onValuesChange={(_c, all) => onChange({ ...value, ...all })}
        requiredMark={false}
      >
        <Form.Item
          name="insuredName"
          label="Insured Name"
          rules={[
            { required: true, message: "Insured name is required" },
            { min: 2, message: "Minimum 2 characters" },
          ]}
        >
          <Input placeholder="e.g., Acme Industries Pvt Ltd" />
        </Form.Item>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0,1fr))",
            gap: 12,
          }}
        >
          <Form.Item
            name="insuredType"
            label="Insured Type"
            rules={[{ required: true }]}
          >
            <Select options={insuredTypeOptions} />
          </Form.Item>

          <Form.Item
            name="lineOfBusiness"
            label="Line of Business"
            rules={[{ required: true }]}
          >
            <Select options={lobOptions} />
          </Form.Item>

          <Form.Item
            name="riskCategory"
            label="Risk Category"
            rules={[{ required: true }]}
          >
            <Select options={riskOptions} />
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
            <DateInput minDate={value.effectiveFrom || undefined} />
          </Form.Item>
        </div>
      </Form>
    </div>
  );
}
