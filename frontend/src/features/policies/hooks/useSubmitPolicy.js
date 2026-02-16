// src/features/policies/hooks/useSubmitPolicy.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { policiesService } from "../../../services/policiesService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useSubmitPolicy() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ policyId }) => {
      const res = await policiesService.submit(policyId);
      return res.data;
    },
    onSuccess: (_data, vars) => {
      toast.success("Policy submitted");
      qc.invalidateQueries({ queryKey: ["policy", vars.policyId] });
      qc.invalidateQueries({ queryKey: ["policies"] });
    },
    onError: (err) => toast.apiError(err, { title: "Submit failed" }),
  });
}
