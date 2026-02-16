// src/features/reinsurance/hooks/useReinsurerExposure.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { reinsuranceService } from "../../../services/reinsuranceService";
import { cleanQuery } from "../../../shared/utils/query";

/**
 * useReinsurerExposure
 * - GET /reinsurance/reinsurers/exposure?reinsurerId=&asOf=
 */

export default function useReinsurerExposure(params) {
  const query = cleanQuery(params || {});

  return useQuery({
    queryKey: ["reinsurance-exposure", query],
    queryFn: async () => {
      const res = await reinsuranceService.getReinsurerExposure(query);
      return res.data;
    },
    keepPreviousData: true,
  });
}
