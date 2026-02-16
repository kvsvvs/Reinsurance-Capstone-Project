// src/shared/components/StatusBadge/statusBadge.config.js
"use strict";

/**
 * Central status styling map
 * - Keep keys as backend enum/status strings
 * - domain is optional: allows same status values to map differently per module
 *
 * AntD Tag colors can be preset strings like:
 * 'success' | 'processing' | 'error' | 'warning' | 'default'
 * or hex colors.
 */

export const STATUS_BADGE_CONFIG = {
  // Default generic statuses
  default: {
    ACTIVE: { color: "green", label: "Active" },
    INACTIVE: { color: "red", label: "Inactive" },
    ENABLED: { color: "green", label: "Enabled" },
    DISABLED: { color: "red", label: "Disabled" },

    DRAFT: { color: "default", label: "Draft" },
    SUBMITTED: { color: "processing", label: "Submitted" },
    APPROVED: { color: "green", label: "Approved" },
    REJECTED: { color: "red", label: "Rejected" },

    OPEN: { color: "processing", label: "Open" },
    REVIEW: { color: "warning", label: "In Review" },
    SETTLED: { color: "green", label: "Settled" },
    CLOSED: { color: "default", label: "Closed" },

    PENDING: { color: "warning", label: "Pending" },
    FAILED: { color: "red", label: "Failed" },
  },

  users: {
    ACTIVE: {
      color: "green",
      label: "ACTIVE",
      tooltip: "User can access the system.",
    },
    INACTIVE: {
      color: "red",
      label: "INACTIVE",
      tooltip: "User is disabled / blocked.",
    },
  },

  policies: {
    DRAFT: { color: "default", label: "DRAFT" },
    SUBMITTED: { color: "processing", label: "SUBMITTED" },
    APPROVED: { color: "green", label: "APPROVED" },
    REJECTED: { color: "red", label: "REJECTED" },
    ENDORSED: { color: "geekblue", label: "ENDORSED" },
  },

  claims: {
    OPEN: { color: "processing", label: "OPEN" },
    REVIEW: { color: "warning", label: "IN REVIEW" },
    APPROVED: { color: "green", label: "APPROVED" },
    REJECTED: { color: "red", label: "REJECTED" },
    SETTLED: { color: "green", label: "SETTLED" },
  },

  treaties: {
    ACTIVE: { color: "green", label: "ACTIVE" },
    EXPIRED: { color: "default", label: "EXPIRED" },
    SUSPENDED: { color: "warning", label: "SUSPENDED" },
  },

  reinsurance: {
    VALID: { color: "green", label: "VALID" },
    WARNINGS: { color: "warning", label: "WARNINGS" },
    ERRORS: { color: "red", label: "ERRORS" },
  },
};

export function getStatusBadgeMeta({ status, domain }) {
  const s = String(status || "UNKNOWN");

  if (domain && STATUS_BADGE_CONFIG[domain] && STATUS_BADGE_CONFIG[domain][s]) {
    return STATUS_BADGE_CONFIG[domain][s];
  }

  if (STATUS_BADGE_CONFIG.default[s]) return STATUS_BADGE_CONFIG.default[s];

  return { color: "default", label: s };
}
