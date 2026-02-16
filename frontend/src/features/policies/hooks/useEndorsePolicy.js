// src/features/policies/hooks/useEndorsePolicy.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { policiesService } from "../../../services/policiesService";
import { toast } from "../../../shared/components/Feedback/toast";
import { endorsePolicySchema } from "../policies.schemas";

/**
 * useEndorsePolicy
 * - Validates payload strictly against allowed endorsement fields
 */

export default function useEndorsePolicy() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ policyId, payload }) => {
      const parsed = endorsePolicySchema.safeParse(payload);
      if (!parsed.success) {
        const msg =
          parsed.error.errors?.[0]?.message || "Invalid endorsement payload";
        const err = new Error(msg);
        err.code = "VALIDATION_ERROR";
        throw err;
      }

      const res = await policiesService.endorse(policyId, parsed.data);
      return res.data;
    },
    onSuccess: (_data, vars) => {
      toast.success("Endorsement created");
      qc.invalidateQueries({ queryKey: ["policy", vars.policyId] });
      qc.invalidateQueries({ queryKey: ["policies"] });
    },
    onError: (err) => toast.apiError(err, { title: "Endorse failed" }),
  });
}
