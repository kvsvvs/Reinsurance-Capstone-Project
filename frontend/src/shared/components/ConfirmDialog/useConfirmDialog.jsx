// src/shared/components/ConfirmDialog/useConfirmDialog.jsx
"use strict";

import { Modal } from "antd";

/**
 * useConfirmDialog
 * - Thin wrapper around AntD Modal.confirm for consistent patterns.
 * - Handles async confirm with loading state automatically.
 *
 * Usage:
 * const confirm = useConfirmDialog();
 * confirm({
 *   title: 'Deactivate user?',
 *   message: 'This user will lose access immediately.',
 *   danger: true,
 *   onConfirm: async () => await mutateAsync(...)
 * });
 */

export default function useConfirmDialog() {
  return function confirm({
    title = "Confirm",
    message,
    content,
    description,
    okText = "Confirm",
    cancelText = "Cancel",
    okType = "primary",
    danger = false,
    maskClosable = false,
    centered = true,
    onConfirm,
    onCancel,
  } = {}) {
    const modal = Modal.confirm({
      title,
      okText,
      cancelText,
      okType,
      centered,
      maskClosable,
      okButtonProps: { danger },
      content: content || (
        <div style={{ display: "grid", gap: 6 }}>
          {message ? <div>{message}</div> : null}
          {description ? (
            <div style={{ opacity: 0.75 }}>{description}</div>
          ) : null}
        </div>
      ),
      onOk: async () => {
        if (typeof onConfirm !== "function") return;

        try {
          modal.update({ okButtonProps: { danger, loading: true } });
          await onConfirm();
        } finally {
          modal.update({ okButtonProps: { danger, loading: false } });
        }
      },
      onCancel: () => {
        if (typeof onCancel === "function") onCancel();
      },
    });

    return modal;
  };
}
