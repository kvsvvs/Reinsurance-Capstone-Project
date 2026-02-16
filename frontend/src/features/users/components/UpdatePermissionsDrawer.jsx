// src/features/users/components/UpdatePermissionsDrawer.jsx
"use strict";

import React, { useEffect, useMemo, useState } from "react";
import { Button, Drawer, Form, Select, Space, Typography } from "antd";
import useUpdateUserPermissions from "../hooks/useUpdateUserPermissions";
import { PERMISSIONS } from "../../../shared/constants/permissions";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";

/**
 * UpdatePermissionsDrawer
 * - Edits permissions list for a single user
 * - In production you’d prefill current permissions from user row or user detail endpoint
 * - Here we allow editing; caller can pass initialPermissions if available
 */

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

export default function UpdatePermissionsDrawer({
  userId,
  open,
  onClose,
  initialPermissions = [],
}) {
  const [form] = Form.useForm();
  const update = useUpdateUserPermissions();
  const [error, setError] = useState(null);

  const permissionOptions = useMemo(
    () => ALL_PERMISSIONS.map((p) => ({ value: p, label: p })),
    [],
  );

  useEffect(() => {
    if (!open) return;
    form.setFieldsValue({ permissions: initialPermissions || [] });
  }, [open, initialPermissions, form]);

  if (!userId) return null;

  async function onFinish(values) {
    setError(null);
    try {
      await update.mutateAsync({
        userId,
        permissions: values.permissions || [],
      });
      onClose?.();
    } catch (e) {
      setError(e);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Update Permissions"
      width={520}
      destroyOnClose
      extra={
        <Space>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="primary"
            loading={update.isPending}
            onClick={() => form.submit()}
          >
            Save
          </Button>
        </Space>
      }
    >
      {error ? (
        <ErrorState
          title="Update permissions failed"
          error={error}
          onRetry={() => form.submit()}
        />
      ) : null}

      <Typography.Paragraph type="secondary">
        Select the permission keys granted to this user. Navigation and actions
        will update accordingly after refresh.
      </Typography.Paragraph>

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
      >
        <Form.Item name="permissions" label="Permissions">
          <Select
            mode="multiple"
            allowClear
            options={permissionOptions}
            placeholder="Select permissions"
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
