// src/layout/AppShell/TopBar.jsx
"use strict";

import React, { useMemo } from "react";
import { Avatar, Button, Dropdown, Space, Tag, Typography } from "antd";
import { BellOutlined, LogoutOutlined, UserOutlined } from "@ant-design/icons";
import useAuth from "../../shared/hooks/useAuth";
import usePermissions from "../../shared/hooks/usePermissions";
import { PERMISSIONS } from "../../shared/constants/permissions";

/**
 * TopBar
 * - User menu (logout)
 * - Notifications button (toggles NotificationCenter via window event)
 */

export default function TopBar() {
  const auth = useAuth();
  const perms = usePermissions();

  const user = auth.user || {};

  const items = useMemo(
    () => [
      {
        key: "logout",
        icon: <LogoutOutlined />,
        label: "Logout",
        onClick: () => auth.logout?.({ allDevices: false }),
      },
    ],
    [auth],
  );

  const showBell = perms.can(PERMISSIONS.NOTIFICATIONS_VIEW);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
      }}
    >
      <Space>
        <Typography.Text strong style={{ fontSize: 14 }}>
          {user.role ? String(user.role) : "User"}
        </Typography.Text>
        {user.role ? (
          <Tag color="geekblue" style={{ borderRadius: 999, fontWeight: 700 }}>
            {String(user.role)}
          </Tag>
        ) : null}
      </Space>

      <Space>
        {showBell ? (
          <Button
            icon={<BellOutlined />}
            onClick={() =>
              window.dispatchEvent(new CustomEvent("app:notifications:toggle"))
            }
          >
            Notifications
          </Button>
        ) : null}

        <Dropdown menu={{ items }} placement="bottomRight" trigger={["click"]}>
          <Button type="text" style={{ height: 40 }}>
            <Space>
              <Avatar icon={<UserOutlined />} />
              <div style={{ display: "grid", textAlign: "left" }}>
                <Typography.Text style={{ fontSize: 13, lineHeight: 1.1 }}>
                  {user.username || user.email || "—"}
                </Typography.Text>
                <Typography.Text
                  type="secondary"
                  style={{ fontSize: 12, lineHeight: 1.1 }}
                >
                  {user.email || ""}
                </Typography.Text>
              </div>
            </Space>
          </Button>
        </Dropdown>
      </Space>
    </div>
  );
}
