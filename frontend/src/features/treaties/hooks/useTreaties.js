// src/features/treaties/hooks/useTreaties.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { treatiesService } from "../../../services/treatiesService";
import { withPagination } from "../../../shared/utils/query";

/**
 * useTreaties
 * - GET /treaties with filters
 */

export default function useTreaties(params) {
  const query = withPagination(params || {});

  return useQuery({
    queryKey: ["treaties", query],
    queryFn: async () => {
      const res = await treatiesService.list(query);
      return res.data;
    },
    keepPreviousData: true,
  });
}
