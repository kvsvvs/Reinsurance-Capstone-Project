// src/features/claims/hooks/useSubmitClaim.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { claimsService } from "../../../services/claimsService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useSubmitClaim() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const res = await claimsService.create(payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Claim created");
      qc.invalidateQueries({ queryKey: ["claims"] });
    },
    onError: (err) => toast.apiError(err, { title: "Create claim failed" }),
  });
}
