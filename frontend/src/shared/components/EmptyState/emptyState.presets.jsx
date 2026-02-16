// src/shared/components/EmptyState/emptyState.presets.jsx
"use strict";

/**
 * EmptyState presets for consistent messaging.
 * Import and pass preset object to <EmptyState preset={...} />
 */

export const emptyStatePresets = {
  noResults: {
    title: "No results found",
    description: "Try adjusting filters or search terms.",
  },
  noUsers: {
    title: "No users yet",
    description: "Create an internal user to start managing access.",
  },
  noPolicies: {
    title: "No policies found",
    description: "Create a draft policy to begin underwriting workflow.",
  },
  noClaims: {
    title: "No claims found",
    description: "Claims will appear here once reported and tracked.",
  },
  noTreaties: {
    title: "No treaties found",
    description: "Create a treaty to enable reinsurance allocation logic.",
  },
  noReinsurers: {
    title: "No reinsurers found",
    description: "Add reinsurers to allocate exposures and track distribution.",
  },
  noAuditLogs: {
    title: "No audit logs",
    description: "No matching compliance records for the selected filters.",
  },
};

export function getEmptyPreset(key) {
  if (!key) return null;
  return emptyStatePresets[key] || null;
}
