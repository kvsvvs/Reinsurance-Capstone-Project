// src/features/claims/hooks/useApproveClaim.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { claimsService } from "../../../services/claimsService";
import { toast } from "../../../shared/components/Feedback/toast";
import { approveClaimSchema } from "../claims.schemas";

export default function useApproveClaim() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ claimId, approvedAmount, remarks }) => {
      const parsed = approveClaimSchema.safeParse({ approvedAmount, remarks });
      if (!parsed.success) {
        const msg =
          parsed.error.errors?.[0]?.message || "Invalid approve payload";
        const e = new Error(msg);
        e.code = "VALIDATION_ERROR";
        throw e;
      }

      const res = await claimsService.approve(claimId, parsed.data);
      return res.data;
    },
    onSuccess: (_data, vars) => {
      toast.success("Claim approved");
      qc.invalidateQueries({ queryKey: ["claim", vars.claimId] });
      qc.invalidateQueries({ queryKey: ["claims"] });
    },
    onError: (err) => toast.apiError(err, { title: "Approve failed" }),
  });
}
