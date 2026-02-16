// src/features/users/components/UsersTable.jsx
"use strict";

import React from "react";
import { Space, Typography } from "antd";
import StatusBadge from "../../../shared/components/StatusBadge/StatusBadge";
import RoleBadge from "./RoleBadge";
import UpdateStatusAction from "./UpdateStatusAction";
import UpdatePermissionsDrawer from "./UpdatePermissionsDrawer";
import usePermissions from "../../../shared/hooks/usePermissions";
import { PERMISSIONS } from "../../../shared/constants/permissions";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";

/**
 * UsersTable
 * - Provides AntD columns config and inline actions
 */

// eslint-disable-next-line no-empty-pattern
function UsersTable({}) {
  return null;
}

UsersTable.columns = function columns() {
  return [
    { title: "Username", dataIndex: "username", key: "username", sorter: true },
    { title: "Email", dataIndex: "email", key: "email" },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (v) => <RoleBadge role={v} />,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (v) => <StatusBadge domain="users" status={v} />,
    },
    {
      title: "Actions",
      key: "actions",
      render: (_value, row) => <UsersRowActions row={row} />,
    },
  ];
};

function UsersRowActions({ row }) {
  const perms = usePermissions();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  return (
    <Space>
      {perms.can(PERMISSIONS.USERS_MANAGE_PERMISSIONS) ? (
        <>
          <a onClick={() => setDrawerOpen(true)}>Permissions</a>
          <UpdatePermissionsDrawer
            userId={row.id}
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
          />
        </>
      ) : null}

      {perms.can(PERMISSIONS.USERS_TOGGLE_STATUS) ? (
        <UpdateStatusAction
          userId={row.id}
          username={row.username}
          currentStatus={row.status}
        />
      ) : null}
    </Space>
  );
}

UsersTable.ErrorBanner = function ErrorBanner({ isError, error, onRetry }) {
  if (!isError) return null;
  return (
    <div style={{ marginTop: 12 }}>
      <ErrorState
        title="Failed to load users"
        error={error}
        onRetry={onRetry}
      />
    </div>
  );
};

export default UsersTable;
