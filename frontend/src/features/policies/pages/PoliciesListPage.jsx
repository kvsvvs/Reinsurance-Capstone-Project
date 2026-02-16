// src/features/policies/pages/PoliciesListPage.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Button, Input, Select } from "antd";
import DataTable from "../../../shared/components/DataTable/DataTable";
import DataTableToolbar from "../../../shared/components/DataTable/DataTableToolbar";
import usePagination from "../../../shared/hooks/usePagination";
import useDebounce from "../../../shared/hooks/useDebounce";
import usePolicies from "../hooks/usePolicies";
import PolicyListTable from "../components/PolicyListTable";
import usePermissions from "../../../shared/hooks/usePermissions";
import { PERMISSIONS } from "../../../shared/constants/permissions";
import { POLICY_STATUS } from "../../../shared/constants/policy";

export default function PoliciesListPage() {
  const perms = usePermissions();
  const pagination = usePagination({
    page: 1,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const [status, setStatus] = useState(undefined);
  const [lob, setLob] = useState(undefined);
  const [q, setQ] = useState("");
  const qDebounced = useDebounce(q, 300);

  const query = useMemo(() => {
    return {
      ...pagination.query,
      status: status || undefined,
      lob: lob || undefined,
      q: qDebounced || undefined,
    };
  }, [pagination.query, status, lob, qDebounced]);

  // eslint-disable-next-line no-unused-vars
  const { data, isLoading, isError, error, refetch } = usePolicies(query);

  const toolbarLeft = (
    <>
      <Input.Search
        allowClear
        placeholder="Search insured/policy…"
        style={{ width: 280 }}
        onChange={(e) => setQ(e.target.value)}
      />
      <Select
        allowClear
        placeholder="Status"
        style={{ width: 170 }}
        onChange={(v) => setStatus(v)}
        options={Object.values(POLICY_STATUS).map((s) => ({
          value: s,
          label: s,
        }))}
      />
      <Select
        allowClear
        placeholder="LOB"
        style={{ width: 170 }}
        onChange={(v) => setLob(v)}
        options={[
          { value: "PROPERTY", label: "PROPERTY" },
          { value: "MARINE", label: "MARINE" },
          { value: "MOTOR", label: "MOTOR" },
          { value: "HEALTH", label: "HEALTH" },
          { value: "LIABILITY", label: "LIABILITY" },
          { value: "ENGINEERING", label: "ENGINEERING" },
        ]}
      />
    </>
  );

  const toolbarRight = (
    <>
      {perms.can(PERMISSIONS.POLICIES_CREATE) ? (
        <Button type="primary" href="/policies/new">
          Create Policy
        </Button>
      ) : null}
    </>
  );

  return (
    <>
      <DataTable
        title="Policies"
        toolbar={<DataTableToolbar left={toolbarLeft} right={toolbarRight} />}
        loading={isLoading}
        columns={PolicyListTable.columns()}
        data={data?.items || []}
        rowKey="id"
        pagination={{
          page: data?.page || pagination.page,
          limit: data?.limit || pagination.limit,
          total: data?.total || 0,
        }}
        onChange={pagination.onTableChange}
        emptyText="No policies"
        extra={
          isError ? (
            <a onClick={() => refetch()} style={{ color: "#ef4444" }}>
              Failed to load. Retry
            </a>
          ) : null
        }
      />
    </>
  );
}
