// src/layout/Access/SessionExpiredModal.jsx
"use strict";

import React from "react";
import { Button, Modal, Typography } from "antd";

/**
 * SessionExpiredModal
 * - Shown when backend returns 401 and refresh fails or user token invalid.
 * - Props:
 *   open: boolean
 *   onRefresh: () => Promise<void> | void
 *   onRelogin: () => void
 */

export default function SessionExpiredModal({ open, onRefresh, onRelogin }) {
  return (
    <Modal
      open={open}
      title="Session expired"
      closable={false}
      maskClosable={false}
      footer={
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Button onClick={onRefresh}>Try Refresh</Button>
          <Button type="primary" danger onClick={onRelogin}>
            Re-login
          </Button>
        </div>
      }
    >
      <Typography.Paragraph style={{ marginBottom: 8 }}>
        Your session has expired or is no longer valid. This can happen when:
      </Typography.Paragraph>

      <ul style={{ margin: 0, paddingLeft: 18 }}>
        <li>your access token expired and refresh failed</li>
        <li>you logged out from another device</li>
        <li>your account permissions changed</li>
      </ul>

      <Typography.Paragraph
        type="secondary"
        style={{ marginTop: 12, marginBottom: 0 }}
      >
        Tip: If the issue repeats, share the latest request ID from error
        notifications with support.
      </Typography.Paragraph>
    </Modal>
  );
}
