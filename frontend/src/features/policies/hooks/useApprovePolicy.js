// src/features/policies/hooks/useApprovePolicy.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { policiesService } from "../../../services/policiesService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useApprovePolicy() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ policyId, allocationAsOf }) => {
      const res = await policiesService.approve(policyId, { allocationAsOf });
      return res.data;
    },
    onSuccess: (_data, vars) => {
      toast.success("Policy approved");
      qc.invalidateQueries({ queryKey: ["policy", vars.policyId] });
      qc.invalidateQueries({ queryKey: ["policies"] });
    },
    onError: (err) => toast.apiError(err, { title: "Approve failed" }),
  });
}
