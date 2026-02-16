// src/features/auth/hooks/useLogout.js
"use strict";

import { useMutation } from "@tanstack/react-query";
import { useAuth } from "../../../providers/AuthProvider";
import { toast } from "../../../shared/components/Feedback/toast";

/**
 * useLogout
 * - Calls AuthProvider.logout
 */

export default function useLogout() {
  const { logout } = useAuth();

  const mutation = useMutation({
    mutationFn: async ({ allDevices } = {}) => {
      await logout({ allDevices: Boolean(allDevices) });
      return true;
    },
    onSuccess: () => {
      toast.success("Signed out");
    },
    onError: (err) => {
      toast.apiError(err, { title: "Logout failed" });
    },
  });

  return (args) => mutation.mutateAsync(args);
}
