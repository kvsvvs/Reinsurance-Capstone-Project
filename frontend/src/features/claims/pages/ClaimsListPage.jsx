// src/features/claims/pages/ClaimsListPage.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Button, Input, Select } from "antd";
import DataTable from "../../../shared/components/DataTable/DataTable";
import DataTableToolbar from "../../../shared/components/DataTable/DataTableToolbar";
import usePagination from "../../../shared/hooks/usePagination";
import useDebounce from "../../../shared/hooks/useDebounce";
import useClaims from "../hooks/useClaims";
import ClaimsTable from "../components/ClaimsTable";
import ClaimCreateModal from "../components/ClaimCreateModal";
import usePermissions from "../../../shared/hooks/usePermissions";
import { PERMISSIONS } from "../../../shared/constants/permissions";
import { CLAIM_STATUS } from "../../../shared/constants/claims";

export default function ClaimsListPage() {
  const perms = usePermissions();

  const pagination = usePagination({
    page: 1,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [status, setStatus] = useState(undefined);
  const [q, setQ] = useState("");
  const qDebounced = useDebounce(q, 300);

  const [createOpen, setCreateOpen] = useState(false);

  const query = useMemo(() => {
    return {
      ...pagination.query,
      status: status || undefined,
      q: qDebounced || undefined,
    };
  }, [pagination.query, status, qDebounced]);

  const { data, isLoading, isError, error, refetch } = useClaims(query);

  const toolbarLeft = (
    <>
      <Input.Search
        allowClear
        placeholder="Search claim/policy…"
        style={{ width: 280 }}
        onChange={(e) => setQ(e.target.value)}
      />
      <Select
        allowClear
        placeholder="Status"
        style={{ width: 170 }}
        onChange={(v) => setStatus(v)}
        options={Object.values(CLAIM_STATUS).map((s) => ({
          value: s,
          label: s,
        }))}
      />
    </>
  );

  const toolbarRight = (
    <>
      {perms.can(PERMISSIONS.CLAIMS_CREATE) ? (
        <Button type="primary" onClick={() => setCreateOpen(true)}>
          Create Claim
        </Button>
      ) : null}
    </>
  );

  return (
    <>
      <DataTable
        title="Claims"
        toolbar={<DataTableToolbar left={toolbarLeft} right={toolbarRight} />}
        loading={isLoading}
        columns={ClaimsTable.columns()}
        data={data?.items || []}
        rowKey="id"
        pagination={{
          page: data?.page || pagination.page,
          limit: data?.limit || pagination.limit,
          total: data?.total || 0,
        }}
        onChange={pagination.onTableChange}
        emptyText="No claims"
        extra={
          isError ? (
            <a onClick={() => refetch()} style={{ color: "#ef4444" }}>
              Failed to load. Retry
            </a>
          ) : null
        }
      />

      <ClaimsTable.ErrorBanner
        isError={isError}
        error={error}
        onRetry={refetch}
      />

      <ClaimCreateModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </>
  );
}
