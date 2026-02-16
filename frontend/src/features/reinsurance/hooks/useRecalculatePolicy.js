// src/features/reinsurance/hooks/useRecalculatePolicy.js
"use strict";

import { useMutation } from "@tanstack/react-query";
import { reinsuranceService } from "../../../services/reinsuranceService";
import { toast } from "../../../shared/components/Feedback/toast";

/**
 * useRecalculatePolicy
 * - POST /reinsurance/policies/:policyId/recalculate { asOf? }
 */

export default function useRecalculatePolicy() {
  return useMutation({
    mutationFn: async ({ policyId, asOf }) => {
      const res = await reinsuranceService.recalculatePolicy(policyId, {
        asOf,
      });
      return res.data;
    },
    onSuccess: () => toast.success("Recalculation complete"),
    onError: (err) => toast.apiError(err, { title: "Recalculate failed" }),
  });
}
