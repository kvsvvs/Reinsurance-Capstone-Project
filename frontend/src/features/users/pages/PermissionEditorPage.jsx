// src/features/users/pages/PermissionEditorPage.jsx
"use strict";

import React, { useState } from "react";
import { Card, Input, Typography } from "antd";
import UpdatePermissionsDrawer from "../components/UpdatePermissionsDrawer";

/**
 * PermissionEditorPage
 * - Utility page for opening permission drawer by userId
 * - Useful for demo/testing without navigating from table row
 */

export default function PermissionEditorPage() {
  const [userId, setUserId] = useState("");
  const [open, setOpen] = useState(false);

  return (
    <Card title="Permission Editor" style={{ borderRadius: 12 }}>
      <Typography.Paragraph type="secondary">
        Enter a userId to open the permission editor drawer.
      </Typography.Paragraph>

      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <Input
          placeholder="userId"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          style={{ maxWidth: 360 }}
        />
        <a
          onClick={() => {
            if (!userId.trim()) return;
            setOpen(true);
          }}
        >
          Open editor
        </a>
      </div>

      <UpdatePermissionsDrawer
        userId={open ? userId.trim() : null}
        open={open}
        onClose={() => setOpen(false)}
      />
    </Card>
  );
}
