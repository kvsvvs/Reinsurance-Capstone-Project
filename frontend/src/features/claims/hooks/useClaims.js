// src/features/claims/hooks/useClaims.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { claimsService } from "../../../services/claimsService";
import { withPagination } from "../../../shared/utils/query";

/**
 * useClaims
 * - Claims list (assumes claimsService.list exists and returns { items, page, limit, total })
 */

export default function useClaims(params) {
  const query = withPagination(params || {});

  return useQuery({
    queryKey: ["claims", query],
    queryFn: async () => {
      const res = await claimsService.list(query);
      return res.data;
    },
    keepPreviousData: true,
  });
}
