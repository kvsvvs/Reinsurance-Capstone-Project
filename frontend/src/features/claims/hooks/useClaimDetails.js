// src/features/claims/hooks/useClaimDetails.js
"use strict";

import { useQuery } from "@tanstack/react-query";
import { claimsService } from "../../../services/claimsService";

/**
 * useClaimDetails
 * - GET /claims/:claimId
 */

export default function useClaimDetails(claimId) {
  return useQuery({
    queryKey: ["claim", claimId],
    enabled: Boolean(claimId),
    queryFn: async () => {
      const res = await claimsService.getById(claimId);
      return res.data;
    },
  });
}
