// src/features/treaties/hooks/useUpdateTreaty.js
"use strict";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { treatiesService } from "../../../services/treatiesService";
import { toast } from "../../../shared/components/Feedback/toast";

export default function useUpdateTreaty() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ treatyId, payload }) => {
      const res = await treatiesService.update(treatyId, payload);
      return res.data;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["treaties"] });
      qc.invalidateQueries({ queryKey: ["treaty", vars.treatyId] });
    },
    onError: (err) => toast.apiError(err, { title: "Update treaty failed" }),
  });
}
