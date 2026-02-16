// src/features/users/hooks/useCreateUser.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usersService } from "../../../services/usersService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useCreateUser() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const res = await usersService.create(payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success("User created");
      qc.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (err) => {
      toast.apiError(err, { title: "Create user failed" });
    },
  });
}
