// src/features/reinsurers/hooks/useCreateReinsurer.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reinsurersService } from "../../../services/reinsurersService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useCreateReinsurer() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const res = await reinsurersService.create(payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Reinsurer created");
      qc.invalidateQueries({ queryKey: ["reinsurers"] });
    },
    onError: (err) => toast.apiError(err, { title: "Create reinsurer failed" }),
  });
}
