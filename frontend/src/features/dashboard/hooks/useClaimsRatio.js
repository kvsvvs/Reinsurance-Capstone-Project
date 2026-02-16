// src/features/dashboard/hooks/useClaimsRatio.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "../../../services/dashboardService";
import { cleanQuery } from "../../../shared/utils/query";

export default function useClaimsRatio(params) {
  const query = cleanQuery(params || {});
  return useQuery({
    queryKey: ["dashboard-claims-ratio", query],
    queryFn: async () => {
      const res = await dashboardService.claimsRatio(query);
      return res.data;
    },
    keepPreviousData: true,
  });
}
