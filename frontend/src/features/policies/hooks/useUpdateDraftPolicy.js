// src/features/policies/hooks/useUpdateDraftPolicy.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { policiesService } from "../../../services/policiesService";
import { toast } from "../../../shared/components/Feedback/toast";

/**
 * useUpdateDraftPolicy
 * - PATCH /policies/:policyId
 * - Useful later when editing drafts
 */

export default function useUpdateDraftPolicy() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ policyId, payload }) => {
      const res = await policiesService.updateDraft(policyId, payload);
      return res.data;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["policy", vars.policyId] });
      qc.invalidateQueries({ queryKey: ["policies"] });
      toast.success("Draft updated");
    },
    onError: (err) => {
      toast.apiError(err, { title: "Update draft failed" });
    },
  });
}
