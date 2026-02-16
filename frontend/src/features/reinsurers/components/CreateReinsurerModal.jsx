// src/features/reinsurers/components/CreateReinsurerModal.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Button, Drawer, Form, Input, Select, Space, Typography } from "antd";
import useCreateReinsurer from "../hooks/useCreateReinsurer";
import { createReinsurerSchema } from "../reinsurers.schemas";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";

/**
 * CreateReinsurerModal
 * Endpoint: POST /reinsurers
 * Body: { name, code, country, rating, contactEmail, status? }
 */

export default function CreateReinsurerModal({ open, onClose }) {
  const [form] = Form.useForm();
  const create = useCreateReinsurer();
  const [error, setError] = useState(null);

  const initialValues = useMemo(
    () => ({
      name: "",
      code: "",
      country: "",
      rating: "A",
      contactEmail: "",
      status: "ACTIVE",
    }),
    [],
  );

  async function onFinish(values) {
    setError(null);

    const parsed = createReinsurerSchema.safeParse(values);
    if (!parsed.success) {
      setError({
        message: parsed.error.errors?.[0]?.message || "Invalid input",
        code: "VALIDATION_ERROR",
      });
      return;
    }

    try {
      await create.mutateAsync(parsed.data);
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
      title="Create Reinsurer"
      width={520}
      destroyOnClose
      extra={
        <Space>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="primary"
            loading={create.isPending}
            onClick={() => form.submit()}
          >
            Create
          </Button>
        </Space>
      }
    >
      {error ? (
        <ErrorState
          title="Create reinsurer failed"
          error={error}
          onRetry={() => form.submit()}
        />
      ) : null}

      <Typography.Paragraph type="secondary">
        Maintain clean master data. Codes should be stable identifiers.
      </Typography.Paragraph>

      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
        onFinish={onFinish}
        requiredMark={false}
      >
        <Form.Item
          name="name"
          label="Name"
          rules={[{ required: true, message: "Name is required" }]}
        >
          <Input placeholder="Reinsurer name" />
        </Form.Item>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0,1fr))",
            gap: 12,
          }}
        >
          <Form.Item
            name="code"
            label="Code"
            rules={[{ required: true, message: "Code is required" }]}
          >
            <Input placeholder="e.g., SWISSRE" />
          </Form.Item>

          <Form.Item
            name="country"
            label="Country"
            rules={[{ required: true, message: "Country is required" }]}
          >
            <Input placeholder="e.g., CH" />
          </Form.Item>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0,1fr))",
            gap: 12,
          }}
        >
          <Form.Item name="rating" label="Rating" rules={[{ required: true }]}>
            <Select
              options={[
                { value: "AAA", label: "AAA" },
                { value: "AA", label: "AA" },
                { value: "A", label: "A" },
                { value: "BBB", label: "BBB" },
                { value: "BB", label: "BB" },
                { value: "B", label: "B" },
              ]}
            />
          </Form.Item>

          <Form.Item name="status" label="Status">
            <Select
              options={[
                { value: "ACTIVE", label: "ACTIVE" },
                { value: "INACTIVE", label: "INACTIVE" },
              ]}
            />
          </Form.Item>
        </div>

        <Form.Item
          name="contactEmail"
          label="Contact Email"
          rules={[
            { required: true, message: "Contact email is required" },
            { type: "email" },
          ]}
        >
          <Input placeholder="contact@reinsurer.com" />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
