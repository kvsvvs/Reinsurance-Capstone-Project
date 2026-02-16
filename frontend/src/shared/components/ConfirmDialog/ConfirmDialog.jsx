// src/shared/components/ConfirmDialog/ConfirmDialog.jsx
"use strict";

import React from "react";
import { Modal, Typography } from "antd";

/**
 * ConfirmDialog
 * - Standard confirm modal wrapper for consistent UX across the app.
 *
 * Prefer using `useConfirmDialog()` which wraps Modal.confirm,
 * but this component is helpful when you want controlled rendering.
 */

export default function ConfirmDialog({
  open,
  title = "Confirm",
  message,
  description,
  okText = "Confirm",
  cancelText = "Cancel",
  okType = "primary",
  danger = false,
  confirmLoading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      open={open}
      title={title}
      okText={okText}
      cancelText={cancelText}
      okType={okType}
      okButtonProps={{ danger }}
      confirmLoading={confirmLoading}
      onOk={onConfirm}
      onCancel={onCancel}
      destroyOnClose
    >
      <div style={{ display: "grid", gap: 8 }}>
        {message ? <Typography.Text>{message}</Typography.Text> : null}
        {description ? (
          <Typography.Text type="secondary">{description}</Typography.Text>
        ) : null}
      </div>
    </Modal>
  );
}
