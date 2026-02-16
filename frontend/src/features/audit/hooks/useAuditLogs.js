// src/features/audit/hooks/useAuditLogs.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { auditService } from "../../../services/auditService";
import { cleanQuery, withPagination } from "../../../shared/utils/query";

/**
 * useAuditLogs
 * - GET /audit with advanced filters
 */

export default function useAuditLogs(params) {
  const query = withPagination(cleanQuery(params || {}));

  return useQuery({
    queryKey: ["audit", query],
    queryFn: async () => {
      const res = await auditService.list(query);
      return res.data;
    },
    keepPreviousData: true,
  });
}
