// src/features/reinsurers/hooks/useReinsurers.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { reinsurersService } from "../../../services/reinsurersService";
import { withPagination } from "../../../shared/utils/query";

/**
 * useReinsurers
 * - GET /reinsurers (server pagination + filters)
 */

export default function useReinsurers(params) {
  const query = withPagination(params || {});

  return useQuery({
    queryKey: ["reinsurers", query],
    queryFn: async () => {
      const res = await reinsurersService.list(query);
      return res.data;
    },
    keepPreviousData: true,
  });
}
