// src/features/audit/pages/AuditLogsPage.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Card, Typography } from "antd";
import DataTable from "../../../shared/components/DataTable/DataTable";
import usePagination from "../../../shared/hooks/usePagination";
import useAuditLogs from "../hooks/useAuditLogs";
import AuditLogsTable from "../components/AuditLogsTable";
import AuditFiltersBar from "../components/AuditFiltersBar";
import AuditLogDrawer from "../components/AuditLogDrawer";
import ErrorState from "../../../shared/components/ErrorState/ErrorState";

/**
 * AuditLogsPage
 * Endpoint: GET /audit
 * Query: page, limit, entityType, entityId, action, performedBy, requestId, from, to, sortOrder
 */

export default function AuditLogsPage() {
  const pagination = usePagination({
    page: 1,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const [filters, setFilters] = useState({
    entityType: undefined,
    entityId: undefined,
    action: undefined,
    performedBy: undefined,
    requestId: undefined,
    from: null,
    to: null,
    sortOrder: "desc",
  });

  const [drawer, setDrawer] = useState({ open: false, record: null });

  const query = useMemo(() => {
    return {
      ...pagination.query,
      ...filters,
      from: filters.from ? filters.from.toISOString() : undefined,
      to: filters.to ? filters.to.toISOString() : undefined,
      sortOrder: filters.sortOrder || "desc",
    };
  }, [pagination.query, filters]);

  const { data, isLoading, isError, error, refetch } = useAuditLogs(query);

  const rows = data?.items || [];
  const meta = {
    page: data?.page || pagination.page,
    limit: data?.limit || pagination.limit,
    total: data?.total || 0,
  };

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Card style={{ borderRadius: 12 }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          Audit Logs
        </Typography.Title>
        <Typography.Text type="secondary">
          Compliance-grade audit trail with filters and diffs.
        </Typography.Text>

        <div style={{ marginTop: 12 }}>
          <AuditFiltersBar value={filters} onChange={setFilters} />
        </div>
      </Card>

      {isError ? (
        <ErrorState
          title="Failed to load audit logs"
          error={error}
          onRetry={refetch}
        />
      ) : null}

      <DataTable
        title="Logs"
        loading={isLoading}
        columns={AuditLogsTable.columns({
          onOpen: (record) => setDrawer({ open: true, record }),
        })}
        data={rows}
        rowKey={(r, i) => r.id || r.auditId || r.requestId || i}
        pagination={meta}
        onChange={pagination.onTableChange}
        emptyText="No audit logs"
      />

      <AuditLogDrawer
        open={drawer.open}
        record={drawer.record}
        onClose={() => setDrawer({ open: false, record: null })}
      />
    </div>
  );
}
