// src/features/reinsurance/hooks/usePolicyAllocation.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { reinsuranceService } from "../../../services/reinsuranceService";

/**
 * usePolicyAllocation
 * - GET /reinsurance/policies/:policyId/allocation?endorsementVersion=
 */

export default function usePolicyAllocation({ policyId, endorsementVersion }) {
  return useQuery({
    queryKey: ["reinsurance-allocation", policyId, endorsementVersion || null],
    enabled: Boolean(policyId),
    queryFn: async () => {
      const res = await reinsuranceService.getPolicyAllocation(policyId, {
        endorsementVersion,
      });
      return res.data;
    },
  });
}
