// src/features/claims/hooks/useRejectClaim.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { claimsService } from "../../../services/claimsService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useRejectClaim() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ claimId, reason }) => {
      const res = await claimsService.reject(claimId, { reason });
      return res.data;
    },
    onSuccess: (_data, vars) => {
      toast.success("Claim rejected");
      qc.invalidateQueries({ queryKey: ["claim", vars.claimId] });
      qc.invalidateQueries({ queryKey: ["claims"] });
    },
    onError: (err) => toast.apiError(err, { title: "Reject failed" }),
  });
}
