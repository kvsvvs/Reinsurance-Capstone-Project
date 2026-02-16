// src/features/users/components/CreateUserModal.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Button, Drawer, Form, Input, Select, Space, Typography } from "antd";
import useCreateUser from "../hooks/useCreateUser";
import { createUserSchema } from "../users.schemas";
import { PERMISSIONS } from "../../../shared/constants/permissions";
import { getErrorMessage, toErrorMeta } from "../../../shared/utils/errors";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";
import { ROLES } from "../../../shared/constants/roles";

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

export default function CreateUserModal({ open, onClose }) {
  const [form] = Form.useForm();
  const createUser = useCreateUser();
  const [submitError, setSubmitError] = useState(null);

  const roleOptions = useMemo(
    () =>
      Object.values(ROLES).map((r) => ({
        value: r,
        label: r,
      })),
    [],
  );

  const permissionOptions = useMemo(
    () => ALL_PERMISSIONS.map((p) => ({ value: p, label: p })),
    [],
  );

  const initialValues = useMemo(
    () => ({
      email: "",
      password: "",
      username: "",
      role: ROLES.USER,
      permissions: [],
    }),
    [],
  );

  async function onFinish(values) {
    setSubmitError(null);

    const parsed = createUserSchema.safeParse(values);
    if (!parsed.success) {
      setSubmitError({
        message: parsed.error.errors?.[0]?.message || "Invalid input",
        code: "VALIDATION_ERROR",
      });
      return;
    }

    try {
      await createUser.mutateAsync(parsed.data);
      form.resetFields();
      onClose?.();
    } catch (err) {
      setSubmitError(err);
    }
  }

  const meta = submitError ? toErrorMeta(submitError) : null;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Create User"
      width={520}
      destroyOnClose
      styles={{ body: { paddingBottom: 16 } }}
      extra={
        <Space>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="primary"
            loading={createUser.isPending}
            onClick={() => form.submit()}
          >
            Create
          </Button>
        </Space>
      }
    >
      {submitError ? (
        <div style={{ marginBottom: 12 }}>
          <ErrorState
            title="Create user failed"
            error={submitError}
            showDetails={false}
            onRetry={() => form.submit()}
          />
          {meta?.requestId ? (
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              Request ID: <code>{meta.requestId}</code>
            </Typography.Text>
          ) : null}
        </div>
      ) : null}

      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
        onFinish={onFinish}
        requiredMark={false}
      >
        <Form.Item
          name="username"
          label="Username"
          rules={[{ required: true }, { min: 3 }]}
        >
          <Input placeholder="min 3 characters" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[{ required: true }, { type: "email" }]}
        >
          <Input placeholder="name@company.com" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Password"
          rules={[
            { required: true },
            { min: 8, message: "Minimum 8 characters" },
          ]}
        >
          <Input.Password placeholder="min 8 characters" />
        </Form.Item>

        <Form.Item name="role" label="Role" rules={[{ required: true }]}>
          <Select options={roleOptions} />
        </Form.Item>

        <Form.Item name="permissions" label="Permissions">
          <Select
            mode="multiple"
            allowClear
            placeholder="Select permissions"
            options={permissionOptions}
            optionFilterProp="label"
            showSearch
          />
        </Form.Item>

        {createUser.isError ? (
          <Typography.Text type="danger">
            {getErrorMessage(createUser.error)}
          </Typography.Text>
        ) : null}
      </Form>
    </Drawer>
  );
}
