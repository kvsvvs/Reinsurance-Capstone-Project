// src/features/treaties/pages/TreatiesListPage.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Button } from "antd";
import usePagination from "../../../shared/hooks/usePagination";
import useTreaties from "../hooks/useTreaties";
import DataTable from "../../../shared/components/DataTable/DataTable";
import TreatyListTable from "../components/TreatyListTable";
import TreatyFiltersBar from "../components/TreatyFiltersBar";
import usePermissions from "../../../shared/hooks/usePermissions";
import { PERMISSIONS } from "../../../shared/constants/permissions";

export default function TreatiesListPage() {
  const perms = usePermissions();
  const pagination = usePagination({
    page: 1,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const [filters, setFilters] = useState({
    status: undefined,
    treatyType: undefined,
    reinsurerId: undefined,
    lob: undefined,
    asOf: undefined,
  });

  const query = useMemo(() => {
    return {
      ...pagination.query,
      ...filters,
    };
  }, [pagination.query, filters]);

  const { data, isLoading, isError, refetch } = useTreaties(query);

  return (
    <DataTable
      title="Treaties"
      toolbar={
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <TreatyFiltersBar value={filters} onChange={setFilters} />
          {perms.can(PERMISSIONS.TREATIES_CREATE) ? (
            <Button type="primary" href="/treaties/new">
              Create Treaty
            </Button>
          ) : null}
        </div>
      }
      loading={isLoading}
      columns={TreatyListTable.columns()}
      data={data?.items || []}
      rowKey="id"
      pagination={{
        page: data?.page || pagination.page,
        limit: data?.limit || pagination.limit,
        total: data?.total || 0,
      }}
      onChange={pagination.onTableChange}
      emptyText="No treaties"
      extra={
        isError ? (
          <a onClick={() => refetch()} style={{ color: "#ef4444" }}>
            Failed to load. Retry
          </a>
        ) : null
      }
    />
  );
}
