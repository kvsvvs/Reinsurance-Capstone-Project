// src/features/policies/hooks/usePolicyDetails.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { policiesService } from "../../../services/policiesService";

/**
 * usePolicyDetails
 * - GET /policies/:policyId
 */

export default function usePolicyDetails(policyId) {
  return useQuery({
    queryKey: ["policy", policyId],
    enabled: Boolean(policyId),
    queryFn: async () => {
      const res = await policiesService.getById(policyId);
      return res.data;
    },
  });
}
