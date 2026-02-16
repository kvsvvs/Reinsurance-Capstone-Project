// src/features/policies/hooks/useCreateDraftPolicy.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { policiesService } from "../../../services/policiesService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useCreateDraftPolicy() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const res = await policiesService.createDraft(payload);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["policies"] });
    },
    onError: (err) => {
      toast.apiError(err, { title: "Create policy failed" });
    },
  });
}
