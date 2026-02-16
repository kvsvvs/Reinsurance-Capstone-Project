// src/features/policies/hooks/useRejectPolicy.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { policiesService } from "../../../services/policiesService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useRejectPolicy() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ policyId, reason }) => {
      const res = await policiesService.reject(policyId, { reason });
      return res.data;
    },
    onSuccess: (_data, vars) => {
      toast.success("Policy rejected");
      qc.invalidateQueries({ queryKey: ["policy", vars.policyId] });
      qc.invalidateQueries({ queryKey: ["policies"] });
    },
    onError: (err) => toast.apiError(err, { title: "Reject failed" }),
  });
}
