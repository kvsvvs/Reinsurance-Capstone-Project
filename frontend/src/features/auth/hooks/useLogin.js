// src/features/auth/hooks/useLogin.js
"use strict";

import { useMutation } from "@tanstack/react-query";
import { useAuth } from "../../../providers/AuthProvider";
import { toast } from "../../../shared/components/Feedback/toast";

/**
 * useLogin
 * - Calls AuthProvider.login
 * - Centralizes toast UX
 */

export default function useLogin() {
  const { login } = useAuth();

  return useMutation({
    mutationFn: async ({ email, password }) => {
      const data = await login({ email, password });
      return data;
    },
    onSuccess: () => {
      toast.success("Signed in successfully");
    },
    onError: (err) => {
      // Let the form show inline error; toast is still helpful for global UX
      toast.apiError(err, { title: "Login failed" });
    },
  });
}
