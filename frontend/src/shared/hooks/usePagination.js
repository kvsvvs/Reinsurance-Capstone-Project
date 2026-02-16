// src/shared/hooks/usePagination.js
"use strict";

import { useCallback, useMemo, useState } from "react";

/**
 * usePagination
 * - Standard pagination + sorting state for server-driven tables.
 * - Works with AntD Table/DataTable onChange mapping.
 *
 * Usage:
 * const pagination = usePagination({ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' })
 * <DataTable pagination={{ page: pagination.page, limit: pagination.limit, total }} onChange={pagination.onTableChange} />
 *
 * Query:
 * const { data } = useQuery(['users', pagination.query], () => usersService.list(pagination.query))
 */

export default function usePagination(initial = {}) {
  const [page, setPage] = useState(Number(initial.page) || 1);
  const [limit, setLimit] = useState(Number(initial.limit) || 10);
  const [sortBy, setSortBy] = useState(initial.sortBy || undefined);
  const [sortOrder, setSortOrder] = useState(initial.sortOrder || undefined); // 'asc' | 'desc'

  const reset = useCallback(() => {
    setPage(Number(initial.page) || 1);
    setLimit(Number(initial.limit) || 10);
    setSortBy(initial.sortBy || undefined);
    setSortOrder(initial.sortOrder || undefined);
  }, [initial.page, initial.limit, initial.sortBy, initial.sortOrder]);

  const onTableChange = useCallback(
    ({
      page: nextPage,
      limit: nextLimit,
      sortBy: nextSortBy,
      sortOrder: nextSortOrder,
    }) => {
      if (nextPage != null) setPage(Number(nextPage) || 1);
      if (nextLimit != null) setLimit(Number(nextLimit) || 10);
      setSortBy(nextSortBy || undefined);
      setSortOrder(nextSortOrder || undefined);
    },
    [],
  );

  const setPageSafe = useCallback(
    (p) => setPage(Math.max(1, Number(p) || 1)),
    [],
  );
  const setLimitSafe = useCallback(
    (l) => setLimit(Math.max(1, Number(l) || 10)),
    [],
  );

  const query = useMemo(() => {
    const q = { page, limit };
    if (sortBy) q.sortBy = sortBy;
    if (sortOrder) q.sortOrder = sortOrder;
    return q;
  }, [page, limit, sortBy, sortOrder]);

  return {
    page,
    limit,
    sortBy,
    sortOrder,
    query,

    setPage: setPageSafe,
    setLimit: setLimitSafe,
    setSortBy,
    setSortOrder,

    onTableChange,
    reset,
  };
}
