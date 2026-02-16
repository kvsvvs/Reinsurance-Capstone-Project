// src/shared/components/Form/FormField.jsx
"use strict";

import React from "react";
import { Form, Typography, Tooltip } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

/**
 * FormField (AntD)
 * - Consistent label + help tooltip + required marker
 * - Works with AntD Form validation (rules) OR external validation (zod/custom)
 *
 * Usage:
 * <FormField name="email" label="Email" required>
 *   <Input />
 * </FormField>
 */

export default function FormField({
  name,
  label,
  required = false,
  tooltip,
  extra,
  help,
  validateStatus,
  rules,
  colon = false,
  children,
  noStyle = false,
  valuePropName,
  getValueFromEvent,
  normalize,
  hidden,
}) {
  const labelNode = label ? (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <span>{label}</span>
      {tooltip ? (
        <Tooltip title={tooltip}>
          <InfoCircleOutlined style={{ opacity: 0.7 }} />
        </Tooltip>
      ) : null}
    </span>
  ) : null;

  if (noStyle) {
    return (
      <Form.Item
        name={name}
        hidden={hidden}
        noStyle
        valuePropName={valuePropName}
        getValueFromEvent={getValueFromEvent}
        normalize={normalize}
      >
        {children}
      </Form.Item>
    );
  }

  return (
    <Form.Item
      name={name}
      label={labelNode}
      required={required}
      rules={rules}
      extra={extra}
      help={help}
      validateStatus={validateStatus}
      colon={colon}
      hidden={hidden}
      valuePropName={valuePropName}
      getValueFromEvent={getValueFromEvent}
      normalize={normalize}
      style={{ marginBottom: 14 }}
    >
      {children}
    </Form.Item>
  );
}

/**
 * Small helper for rendering API requestId under a form error area if needed.
 */
export function FormErrorHint({ requestId }) {
  if (!requestId) return null;
  return (
    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
      Request ID: <code>{requestId}</code>
    </Typography.Text>
  );
}
