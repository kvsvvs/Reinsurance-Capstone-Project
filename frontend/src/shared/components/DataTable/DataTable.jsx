// src/shared/components/DataTable/DataTable.jsx
"use strict";

import React, { useMemo } from "react";
import { Card, Table } from "antd";
import DataTableToolbar from "./DataTableToolbar";
import DataTableEmpty from "./DataTableEmpty";

/**
 * Enterprise-grade server-driven DataTable wrapper (Ant Design)
 * - Consistent card layout
 * - Built-in toolbar slot for filters/actions
 * - Server pagination + sorting callback
 * - Standard empty state
 *
 * Usage:
 * <DataTable
 *   title="Users"
 *   toolbar={<DataTableToolbar ... />}
 *   columns={columns}
 *   data={data?.items}
 *   loading={isLoading}
 *   rowKey="id"
 *   pagination={{ page, limit, total }}
 *   onChange={({ page, limit, sortBy, sortOrder }) => setState(...) }
 * />
 */

function normalizeSorter(sorter) {
  // AntD: sorter can be object or array
  const s = Array.isArray(sorter) ? sorter[0] : sorter;
  const sortBy = s?.field ? String(s.field) : undefined;

  let sortOrder;
  if (s?.order === "ascend") sortOrder = "asc";
  else if (s?.order === "descend") sortOrder = "desc";

  return { sortBy, sortOrder };
}

export default function DataTable({
  title,
  extra,
  toolbar,
  columns,
  data,
  loading,
  rowKey = "id",
  pagination,
  onChange,
  size = "middle",
  sticky = true,
  scroll = { x: "max-content" },
  emptyText,
}) {
  const items = Array.isArray(data) ? data : [];

  const antdPagination = useMemo(() => {
    if (!pagination) return false;

    return {
      current: pagination.page || 1,
      pageSize: pagination.limit || 10,
      total: pagination.total || 0,
      showSizeChanger: true,
      showTotal: (total, range) => `${range[0]}–${range[1]} of ${total}`,
    };
  }, [pagination]);

  const locale = useMemo(() => {
    return {
      emptyText: <DataTableEmpty title={emptyText || "No records found"} />,
    };
  }, [emptyText]);

  return (
    <Card
      title={title}
      extra={extra}
      bodyStyle={{ paddingTop: toolbar ? 12 : 16 }}
      style={{ borderRadius: 12 }}
    >
      {toolbar ? <div style={{ marginBottom: 12 }}>{toolbar}</div> : null}

      <Table
        size={size}
        sticky={sticky}
        rowKey={rowKey}
        loading={loading}
        columns={columns}
        dataSource={items}
        pagination={antdPagination}
        scroll={scroll}
        locale={locale}
        onChange={(pager, _filters, sorter) => {
          if (!onChange || !pagination) return;

          const { sortBy, sortOrder } = normalizeSorter(sorter);

          onChange({
            page: pager?.current || pagination.page || 1,
            limit: pager?.pageSize || pagination.limit || 10,
            sortBy,
            sortOrder,
          });
        }}
      />
    </Card>
  );
}
