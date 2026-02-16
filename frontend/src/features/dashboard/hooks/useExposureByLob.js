// src/features/dashboard/hooks/useExposureByLob.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "../../../services/dashboardService";
import { cleanQuery } from "../../../shared/utils/query";

export default function useExposureByLob(params) {
  const query = cleanQuery(params || {});
  return useQuery({
    queryKey: ["dashboard-exposure-by-lob", query],
    queryFn: async () => {
      const res = await dashboardService.exposureByLob(query);
      return res.data;
    },
    keepPreviousData: true,
  });
}
