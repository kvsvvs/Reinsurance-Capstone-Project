// src/features/treaties/hooks/useCreateTreaty.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { treatiesService } from "../../../services/treatiesService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useCreateTreaty() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const res = await treatiesService.create(payload);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["treaties"] });
    },
    onError: (err) => toast.apiError(err, { title: "Create treaty failed" }),
  });
}
