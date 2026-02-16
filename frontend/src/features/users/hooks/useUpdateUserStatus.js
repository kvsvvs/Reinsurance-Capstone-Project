// src/features/users/hooks/useUpdateUserStatus.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usersService } from "../../../services/usersService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useUpdateUserStatus() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, status }) => {
      const res = await usersService.updateStatus(userId, status);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Status updated");
      qc.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (err) => {
      toast.apiError(err, { title: "Update status failed" });
    },
  });
}
