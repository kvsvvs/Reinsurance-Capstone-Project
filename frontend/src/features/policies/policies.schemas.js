// src/features/policies/policies.schemas.js
"use strict";

import { z } from "zod";
import { isSameOrBefore } from "../../shared/utils/dates";

/**
 * policies.schemas.js
 * Mirrors backend validations:
 * - insuredName min 2
 * - insuredType enum
 * - lineOfBusiness enum
 * - sumInsured number >= 1
 * - premium number >= 0
 * - dates valid and effectiveFrom <= effectiveTo
 *
 * Note: We keep enums permissive enough for now; align exact values if needed.
 */

const insuredTypeEnum = z.enum(["INDIVIDUAL", "CORPORATE", ]);
const lobEnum = z.enum([
  "PROPERTY",
  "MARINE",
  "MOTOR",
  "HEALTH",
  "LIABILITY",
  "ENGINEERING",
]);
const riskEnum = z.enum(["LOW", "MEDIUM", "HIGH"]).optional();

/**
 * ✅ Step 1 schema (General)
 * Only validates fields collected in PolicyStepGeneral.
 */
export const policyStepGeneralSchema = z
  .object({
    insuredName: z
      .string()
      .min(2, "Insured name must be at least 2 characters"),
    insuredType: insuredTypeEnum,
    lineOfBusiness: lobEnum,
    riskCategory: riskEnum.default("MEDIUM"),

    effectiveFrom: z.string().min(1, "Effective From is required"),
    effectiveTo: z.string().min(1, "Effective To is required"),
  })
  .refine((v) => isSameOrBefore(v.effectiveFrom, v.effectiveTo, "day"), {
    message: "effectiveFrom must be <= effectiveTo",
    path: ["effectiveTo"],
  });

/**
 * ✅ Step 2 schema (Coverage)
 * Only validates fields collected in PolicyStepCoverage.
 */
export const policyStepCoverageSchema = z.object({
  sumInsured: z.number().min(1, "Sum insured must be >= 1"),
  premium: z.number().min(0, "Premium must be >= 0"),
  retentionLimit: z.number().min(0, "Retention limit must be >= 0"),
});

/**
 * ✅ Full schema used for final create-draft submit (Step 3 confirm)
 */
export const createDraftPolicySchema = policyStepGeneralSchema.and(
  policyStepCoverageSchema,
);

/**
 * ✅ Update draft schema
 * Keep same as create for now (existing behavior), so other code is not disturbed.
 */
export const updateDraftPolicySchema = createDraftPolicySchema;

/**
 * Endorsement supports only:
 * sumInsured, premium, retentionLimit, riskCategory, effectiveTo
 */
export const endorsePolicySchema = z
  .object({
    sumInsured: z.number().min(1).optional(),
    premium: z.number().min(0).optional(),
    retentionLimit: z.number().min(0).optional(),
    riskCategory: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
    effectiveTo: z.string().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, {
    message: "At least one field must be provided",
  });
