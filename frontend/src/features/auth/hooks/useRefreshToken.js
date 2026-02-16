// src/features/auth/hooks/useRefreshToken.js
"use strict";

import { useMutation } from "@tanstack/react-query";
import { useAuth } from "../../../providers/AuthProvider";
import { toast } from "../../../shared/components/Feedback/toast";

/**
 * useRefreshToken
 * - Calls AuthProvider.refresh
 * - Not used by apiClient auto-refresh (that happens at interceptor level),
 *   but useful for explicit "refresh session" buttons or boot flows.
 */

export default function useRefreshToken() {
  const { refresh } = useAuth();

  return useMutation({
    mutationFn: async () => {
      const data = await refresh();
      return data;
    },
    onSuccess: () => {
      toast.info("Session refreshed");
    },
    onError: (err) => {
      toast.apiError(err, { title: "Session refresh failed" });
    },
  });
}
