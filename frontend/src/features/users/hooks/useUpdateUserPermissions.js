// src/features/users/hooks/useUpdateUserPermissions.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usersService } from "../../../services/usersService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useUpdateUserPermissions() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, permissions }) => {
      const res = await usersService.updatePermissions(userId, permissions);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Permissions updated");
      qc.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (err) => {
      toast.apiError(err, { title: "Update permissions failed" });
    },
  });
}
