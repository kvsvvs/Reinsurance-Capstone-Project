// src/features/users/pages/UsersListPage.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Button, Input, Select, Space, Tooltip } from "antd";
import { useNavigate } from "react-router-dom";
import {
  SafetyCertificateOutlined,
  AppstoreOutlined,
  UserAddOutlined,
} from "@ant-design/icons";

import DataTable from "../../../shared/components/DataTable/DataTable";
import DataTableToolbar from "../../../shared/components/DataTable/DataTableToolbar";
import usePagination from "../../../shared/hooks/usePagination";
import useDebounce from "../../../shared/hooks/useDebounce";
import useUsers from "../hooks/useUsers";
import UsersTable from "../components/UsersTable";
import CreateUserModal from "../components/CreateUserModal";
import usePermissions from "../../../shared/hooks/usePermissions";
import { PERMISSIONS } from "../../../shared/constants/permissions";
import { ROLES } from "../../../shared/constants/roles";
import { ROUTES } from "../../../routes/route.constants";

export default function UsersListPage() {
  const navigate = useNavigate();
  const perms = usePermissions();

  const pagination = usePagination({
    page: 1,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const [status, setStatus] = useState(undefined);
  const [role, setRole] = useState(undefined);
  const [q, setQ] = useState("");
  const qDebounced = useDebounce(q, 300);

  const [createOpen, setCreateOpen] = useState(false);

  const roleOptions = useMemo(() => {
    return Object.values(ROLES).map((value) => ({
      value,
      label: value,
    }));
  }, []);

  const query = useMemo(() => {
    return {
      ...pagination.query,
      status: status || undefined,
      role: role || undefined,
      q: qDebounced || undefined,
    };
  }, [pagination.query, status, role, qDebounced]);

  const { data, isLoading, isError, error, refetch } = useUsers(query);

  const toolbarLeft = (
    <>
      <Input.Search
        allowClear
        placeholder="Search username/email…"
        style={{ width: 280 }}
        onChange={(e) => setQ(e.target.value)}
      />

      <Select
        allowClear
        placeholder="Role"
        style={{ width: 220 }}
        value={role}
        onChange={(v) => setRole(v)}
        options={roleOptions}
      />

      <Select
        allowClear
        placeholder="Status"
        style={{ width: 160 }}
        value={status}
        onChange={(v) => setStatus(v)}
        options={[
          { value: "ACTIVE", label: "ACTIVE" },
          { value: "INACTIVE", label: "INACTIVE" },
        ]}
      />
    </>
  );

  const canEditPerms = perms.can(PERMISSIONS.USERS_EDIT_PERMISSIONS);
  const canCreate = perms.can(PERMISSIONS.USERS_CREATE);

  const toolbarRight = (
    <Space>
      {canEditPerms ? (
        <>
          <Tooltip title="Role → Permission matrix view">
            <Button
              icon={<AppstoreOutlined />}
              onClick={() => navigate(ROUTES.USERS_ROLE_MATRIX)}
            >
              Role Matrix
            </Button>
          </Tooltip>

          <Tooltip title="Open permissions editor drawer by userId">
            <Button
              icon={<SafetyCertificateOutlined />}
              onClick={() => navigate(ROUTES.USERS_PERMISSIONS)}
            >
              Permission Editor
            </Button>
          </Tooltip>
        </>
      ) : null}

      {canCreate ? (
        <Button
          type="primary"
          icon={<UserAddOutlined />}
          onClick={() => setCreateOpen(true)}
        >
          Create User
        </Button>
      ) : null}
    </Space>
  );

  return (
    <>
      <DataTable
        title="Users"
        toolbar={<DataTableToolbar left={toolbarLeft} right={toolbarRight} />}
        loading={isLoading}
        columns={UsersTable.columns({})}
        data={data?.items || []}
        rowKey="id"
        pagination={{
          page: data?.page || pagination.page,
          limit: data?.limit || pagination.limit,
          total: data?.total || 0,
        }}
        onChange={pagination.onTableChange}
        emptyText="No users"
      />

      <UsersTable.ErrorBanner
        isError={isError}
        error={error}
        onRetry={refetch}
      />

      <CreateUserModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </>
  );
}
