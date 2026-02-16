// src/features/dashboard/hooks/useLossRatioTrend.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "../../../services/dashboardService";
import { cleanQuery } from "../../../shared/utils/query";

export default function useLossRatioTrend(params) {
  const query = cleanQuery(params || {});
  return useQuery({
    queryKey: ["dashboard-loss-ratio-trend", query],
    queryFn: async () => {
      const res = await dashboardService.lossRatioTrend(query);
      return res.data;
    },
    keepPreviousData: true,
  });
}
