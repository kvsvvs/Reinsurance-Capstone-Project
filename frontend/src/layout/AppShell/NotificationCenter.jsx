// src/layout/AppShell/NotificationCenter.jsx
"use strict";

import React, { useEffect, useState } from "react";
import { Drawer, Empty, List, Tag, Typography } from "antd";
import usePermissions from "../../shared/hooks/usePermissions";
import { PERMISSIONS } from "../../shared/constants/permissions";
import { formatDateTime } from "../../shared/utils/dates";

// Demo notifications (replace with server-driven later)
// Created ONCE at module init (not during render, not in an effect)
const DEMO_ITEMS = (() => {
  const now = Date.now();
  return [
    {
      id: "n1",
      severity: "INFO",
      title: "Allocation recalculated",
      message: "Policy P-1023 allocation was recalculated successfully.",
      at: new Date(now).toISOString(),
    },
    {
      id: "n2",
      severity: "WARN",
      title: "Allocation warnings",
      message: "Treaty limits may be exceeded for LOB PROPERTY.",
      at: new Date(now - 3600 * 1000).toISOString(),
    },
  ];
})();

export default function NotificationCenter() {
  const perms = usePermissions();
  const allowed = perms.can(PERMISSIONS.NOTIFICATIONS_VIEW);

  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = () => setOpen((v) => !v);
    window.addEventListener("app:notifications:toggle", handler);
    return () =>
      window.removeEventListener("app:notifications:toggle", handler);
  }, []);

  if (!allowed) return null;

  const items = DEMO_ITEMS;

  return (
    <Drawer
      open={open}
      onClose={() => setOpen(false)}
      title="Notifications"
      width={420}
      destroyOnClose
    >
      {items.length === 0 ? <Empty description="No notifications" /> : null}

      {items.length ? (
        <List
          itemLayout="vertical"
          dataSource={items}
          renderItem={(n) => (
            <List.Item key={n.id} style={{ paddingLeft: 0, paddingRight: 0 }}>
              <List.Item.Meta
                title={
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <Typography.Text strong>{n.title}</Typography.Text>
                    <Tag
                      color={
                        n.severity === "WARN"
                          ? "gold"
                          : n.severity === "ERROR"
                            ? "red"
                            : "blue"
                      }
                      style={{ borderRadius: 999, fontWeight: 700 }}
                    >
                      {n.severity}
                    </Tag>
                  </div>
                }
                description={
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {formatDateTime(n.at)}
                  </Typography.Text>
                }
              />
              <Typography.Paragraph style={{ margin: 0 }}>
                {n.message}
              </Typography.Paragraph>
            </List.Item>
          )}
        />
      ) : null}
    </Drawer>
  );
}
