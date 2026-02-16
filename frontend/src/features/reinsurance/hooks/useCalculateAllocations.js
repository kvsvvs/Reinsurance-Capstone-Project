// src/features/reinsurance/hooks/useCalculateAllocations.js
"use strict";

import { useMutation } from "@tanstack/react-query";
import { reinsuranceService } from "../../../services/reinsuranceService";
import { toast } from "../../../shared/components/Feedback/toast";

/**
 * useCalculateAllocations
 * - POST /reinsurance/policies/:policyId/calculate { persist?, asOf? }
 */

export default function useCalculateAllocations() {
  return useMutation({
    mutationFn: async ({ policyId, persist, asOf }) => {
      const res = await reinsuranceService.calculatePolicyAllocation(policyId, {
        persist: Boolean(persist),
        asOf,
      });
      return res.data;
    },
    onSuccess: () => toast.success("Allocation calculated"),
    onError: (err) => toast.apiError(err, { title: "Calculate failed" }),
  });
}
