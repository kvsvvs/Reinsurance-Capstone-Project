// src/features/admin/hooks/useAdminConfig.js
"use strict";

import { useMemo, useState } from "react";

/**
 * useAdminConfig
 * - Placeholder hook because Admin backend contract isn't provided in blueprint.
 * - Replace with react-query mutations to your admin endpoints later.
 */

export default function useAdminConfig() {
  const [isSaving, setIsSaving] = useState(false);

  const api = useMemo(() => {
    return {
      isSaving,

      // eslint-disable-next-line no-unused-vars
      saveThresholds: async (_payload) => {
        setIsSaving(true);
        try {
          // TODO: Replace with adminService.saveThresholds(payload)
          await new Promise((r) => setTimeout(r, 450));
          return true;
        } finally {
          setIsSaving(false);
        }
      },

      // eslint-disable-next-line no-unused-vars
      saveTreatyProfiles: async (_payload) => {
        setIsSaving(true);
        try {
          // TODO: Replace with adminService.saveTreatyProfiles(payload)
          await new Promise((r) => setTimeout(r, 450));
          return true;
        } finally {
          setIsSaving(false);
        }
      },
    };
  }, [isSaving]);

  return api;
}
