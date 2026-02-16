// src/features/claims/hooks/useReviewClaim.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { claimsService } from "../../../services/claimsService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useReviewClaim() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ claimId, remarks }) => {
      const res = await claimsService.review(claimId, { remarks });
      return res.data;
    },
    onSuccess: (_data, vars) => {
      toast.success("Claim moved to review");
      qc.invalidateQueries({ queryKey: ["claim", vars.claimId] });
      qc.invalidateQueries({ queryKey: ["claims"] });
    },
    onError: (err) => toast.apiError(err, { title: "Review failed" }),
  });
}
