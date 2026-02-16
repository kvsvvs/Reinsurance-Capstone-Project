// src/features/policies/hooks/usePolicies.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { policiesService } from "../../../services/policiesService";
import { withPagination } from "../../../shared/utils/query";

/**
 * usePolicies
 * - Policy list (server-driven)
 * - Assumes GET /policies exists and returns { items, page, limit, total }
 */

export default function usePolicies(params) {
  const query = withPagination(params || {});

  return useQuery({
    queryKey: ["policies", query],
    queryFn: async () => {
      const res = await policiesService.list(query);
      return res.data;
    },
    keepPreviousData: true,
  });
}
