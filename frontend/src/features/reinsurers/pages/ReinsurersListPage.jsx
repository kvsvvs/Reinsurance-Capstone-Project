// src/features/reinsurers/pages/ReinsurersListPage.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Button, Input, Select } from "antd";
import DataTable from "../../../shared/components/DataTable/DataTable";
import DataTableToolbar from "../../../shared/components/DataTable/DataTableToolbar";
import usePagination from "../../../shared/hooks/usePagination";
import useDebounce from "../../../shared/hooks/useDebounce";
import useReinsurers from "../hooks/useReinsurers";
import ReinsurersTable from "../components/ReinsurersTable";
import CreateReinsurerModal from "../components/CreateReinsurerModal";
import usePermissions from "../../../shared/hooks/usePermissions";
import { PERMISSIONS } from "../../../shared/constants/permissions";

export default function ReinsurersListPage() {
  const perms = usePermissions();

  const pagination = usePagination({
    page: 1,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [status, setStatus] = useState(undefined);
  const [rating, setRating] = useState(undefined);
  const [q, setQ] = useState("");
  const qDebounced = useDebounce(q, 300);

  const [createOpen, setCreateOpen] = useState(false);

  const query = useMemo(() => {
    return {
      ...pagination.query,
      status: status || undefined,
      rating: rating || undefined,
      q: qDebounced || undefined,
    };
  }, [pagination.query, status, rating, qDebounced]);

  const { data, isLoading, isError, error, refetch } = useReinsurers(query);

  const toolbarLeft = (
    <>
      <Input.Search
        allowClear
        placeholder="Search name/code…"
        style={{ width: 280 }}
        onChange={(e) => setQ(e.target.value)}
      />
      <Select
        allowClear
        placeholder="Status"
        style={{ width: 170 }}
        onChange={(v) => setStatus(v)}
        options={[
          { value: "ACTIVE", label: "ACTIVE" },
          { value: "INACTIVE", label: "INACTIVE" },
        ]}
      />
      <Select
        allowClear
        placeholder="Rating"
        style={{ width: 170 }}
        onChange={(v) => setRating(v)}
        options={[
          { value: "AAA", label: "AAA" },
          { value: "AA", label: "AA" },
          { value: "A", label: "A" },
          { value: "BBB", label: "BBB" },
          { value: "BB", label: "BB" },
          { value: "B", label: "B" },
        ]}
      />
    </>
  );

  const toolbarRight = (
    <>
      {perms.can(PERMISSIONS.REINSURERS_CREATE) ? (
        <Button type="primary" onClick={() => setCreateOpen(true)}>
          Create Reinsurer
        </Button>
      ) : null}
    </>
  );

  return (
    <>
      <DataTable
        title="Reinsurers"
        toolbar={<DataTableToolbar left={toolbarLeft} right={toolbarRight} />}
        loading={isLoading}
        columns={ReinsurersTable.columns()}
        data={data?.items || []}
        rowKey="id"
        pagination={{
          page: data?.page || pagination.page,
          limit: data?.limit || pagination.limit,
          total: data?.total || 0,
        }}
        onChange={pagination.onTableChange}
        emptyText="No reinsurers"
        extra={
          isError ? (
            <a onClick={() => refetch()} style={{ color: "#ef4444" }}>
              Failed to load. Retry
            </a>
          ) : null
        }
      />

      <ReinsurersTable.ErrorBanner
        isError={isError}
        error={error}
        onRetry={refetch}
      />

      <CreateReinsurerModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </>
  );
}
