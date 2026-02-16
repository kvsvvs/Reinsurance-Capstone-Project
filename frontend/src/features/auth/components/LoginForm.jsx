// src/features/auth/components/LoginForm.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Alert, Button, Divider, Form, Input, Space, Typography } from "antd";
import { LockOutlined, MailOutlined } from "@ant-design/icons";
import useLogin from "../hooks/useLogin";
import { loginSchema } from "../auth.schemas";
import { getErrorMessage, toErrorMeta } from "../../../shared/utils/errors";

/**
 * LoginForm
 * - AntD Form + strict schema validation (mirrors backend)
 * - Shows requestId on failures (compliance traceability)
 * - Redirects to app after success
 */

export default function LoginForm() {
  const [form] = Form.useForm();
  const login = useLogin();
  const [error, setError] = useState(null);

  const initialValues = useMemo(() => ({ email: "", password: "" }), []);

  async function onFinish(values) {
    setError(null);

    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      const msg = parsed.error.errors?.[0]?.message || "Invalid input";
      setError({ message: msg, code: "VALIDATION_ERROR" });
      return;
    }

    try {
      await login.mutateAsync(parsed.data);
      window.location.assign("/");
    } catch (err) {
      setError(err);
    }
  }

  const meta = error ? toErrorMeta(error) : null;

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={initialValues}
      onFinish={onFinish}
      requiredMark={false}
      style={{ width: "100%" }}
    >
      {error ? (
        <Alert
          type="error"
          showIcon
          style={{
            marginBottom: 14,
            borderRadius: 12,
            border: "1px solid rgba(239,68,68,0.25)",
            background: "rgba(239,68,68,0.06)",
          }}
          message="Sign-in failed"
          description={
            <div style={{ display: "grid", gap: 6 }}>
              <div>{getErrorMessage(error, "Unable to sign in")}</div>
              {meta?.requestId ? (
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  Request ID: <code>{meta.requestId}</code>
                </Typography.Text>
              ) : null}
            </div>
          }
        />
      ) : null}

      <Form.Item
        name="email"
        label={
          <Typography.Text style={{ fontWeight: 600 }}>Email</Typography.Text>
        }
        rules={[
          { required: true, message: "Email is required" },
          { type: "email", message: "Enter a valid email" },
        ]}
      >
        <Input
          size="large"
          prefix={<MailOutlined style={{ color: "rgba(148,163,184,1)" }} />}
          placeholder="name@company.com"
          autoComplete="email"
          style={{
            borderRadius: 14,
            padding: "10px 12px",
          }}
        />
      </Form.Item>

      <Form.Item
        name="password"
        label={
          <Typography.Text style={{ fontWeight: 600 }}>
            Password
          </Typography.Text>
        }
        rules={[
          { required: true, message: "Password is required" },
          { min: 8, message: "Password must be at least 8 characters" },
        ]}
      >
        <Input.Password
          size="large"
          prefix={<LockOutlined style={{ color: "rgba(148,163,184,1)" }} />}
          placeholder="Your password"
          autoComplete="current-password"
          style={{
            borderRadius: 14,
            padding: "10px 12px",
          }}
        />
      </Form.Item>

      <Divider style={{ margin: "14px 0 12px", borderColor: "#eef2ff" }} />

      <Space direction="vertical" style={{ width: "100%" }} size="middle">
        <Button
          type="primary"
          htmlType="submit"
          size="large"
          loading={login.isPending}
          block
          style={{
            height: 44,
            borderRadius: 14,
            fontWeight: 700,
            boxShadow: "0 12px 24px rgba(22,119,255,0.22)",
          }}
        >
          Sign in
        </Button>

        <div style={{ display: "grid", gap: 6 }}>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            Access is monitored and logged for security and compliance.
          </Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            If you believe you received this page in error, contact your system
            administrator.
          </Typography.Text>
        </div>
      </Space>
    </Form>
  );
}
