// src/features/dashboard/hooks/useReinsurerDistribution.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "../../../services/dashboardService";
import { cleanQuery } from "../../../shared/utils/query";

export default function useReinsurerDistribution(params) {
  const query = cleanQuery(params || {});
  return useQuery({
    queryKey: ["dashboard-reinsurer-distribution", query],
    queryFn: async () => {
      const res = await dashboardService.reinsurerDistribution(query);
      return res.data;
    },
    keepPreviousData: true,
  });
}
