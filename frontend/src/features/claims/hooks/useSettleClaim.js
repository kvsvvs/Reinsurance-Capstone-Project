// src/features/claims/hooks/useSettleClaim.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { claimsService } from "../../../services/claimsService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useSettleClaim() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ claimId, remarks }) => {
      const res = await claimsService.settle(claimId, { remarks });
      return res.data;
    },
    onSuccess: (_data, vars) => {
      toast.success("Claim settled");
      qc.invalidateQueries({ queryKey: ["claim", vars.claimId] });
      qc.invalidateQueries({ queryKey: ["claims"] });
    },
    onError: (err) => toast.apiError(err, { title: "Settle failed" }),
  });
}
