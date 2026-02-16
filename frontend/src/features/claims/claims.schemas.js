// src/features/claims/claims.schemas.js
"use strict";

import { z } from "zod";
import { isSameOrBefore } from "../../shared/utils/dates";

/**
 * claims.schemas.js
 * Mirrors backend validators (based on provided contract):
 * - policyId required
 * - claimAmount number
 * - incidentDate date
 * - reportedDate date
 * - remarks optional
 *
 * Domain note:
 * reportedDate should be >= incidentDate (common rule).
 * If backend differs, remove/adjust refine.
 */

export const createClaimSchema = z
  .object({
    policyId: z.string().min(1, "policyId is required"),
    claimAmount: z.number().min(0, "claimAmount must be >= 0"),
    incidentDate: z.string().min(1, "incidentDate is required"),
    reportedDate: z.string().min(1, "reportedDate is required"),
    remarks: z.string().optional(),
  })
  .refine((v) => isSameOrBefore(v.incidentDate, v.reportedDate, "day"), {
    message: "reportedDate must be >= incidentDate",
    path: ["reportedDate"],
  });

export const approveClaimSchema = z.object({
  approvedAmount: z.number().min(0, "approvedAmount must be >= 0"),
  remarks: z.string().optional(),
});
