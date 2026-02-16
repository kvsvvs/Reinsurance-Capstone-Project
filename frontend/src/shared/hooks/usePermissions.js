// src/shared/hooks/usePermissions.js
"use strict";

import { usePermissions as usePermissionsFromProvider } from "../../providers/PermissionProvider";

/**
 * usePermissions (shared)
 * - Thin re-export for consistent imports.
 *
 * Usage:
 * const { can, canAny, role } = usePermissions();
 */

export default function usePermissions() {
  return usePermissionsFromProvider();
}
