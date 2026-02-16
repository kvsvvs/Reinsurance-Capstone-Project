// src/features/treaties/treaties.schemas.js
"use strict";

import { z } from "zod";
import { isSameOrBefore } from "../../shared/utils/dates";

/**
 * treaties.schemas.js
 * Mirrors backend validations:
 * - treatyName required (min 2, max 200)
 * - sharePercentage 0..100
 * - retentionLimit >=0
 * - treatyLimit >=0
 * - priority >= 0
 * - applicableLOBs array min 1
 * - effectiveFrom <= effectiveTo
 * - treatyType enum
 * - status enum (ACTIVE/INACTIVE/EXPIRED)
 */

const treatyTypeEnum = z.enum(["QUOTA_SHARE", "SURPLUS", "XOL"]);
const treatyStatusEnum = z.enum(["ACTIVE", "INACTIVE", "EXPIRED"]);

const lobEnum = z.enum(["PROPERTY", "MOTOR", "HEALTH", "LIFE"]);

export const createTreatySchema = z
  .object({
    treatyName: z
      .string()
      .trim()
      .min(2, "treatyName must be at least 2 chars")
      .max(200, "treatyName must be <= 200 chars"),
    treatyType: treatyTypeEnum,
    reinsurerId: z.string().min(1, "reinsurerId is required"),
    status: treatyStatusEnum.optional(),
    applicableLOBs: z.array(lobEnum).min(1, "Select at least one LOB"),
    sharePercentage: z.number().min(0).max(100),
    retentionLimit: z.number().min(0),
    treatyLimit: z.number().min(0),
    effectiveFrom: z.string().min(1, "effectiveFrom is required"),
    effectiveTo: z.string().min(1, "effectiveTo is required"),
    priority: z.number().min(0).optional(),
  })
  .refine((v) => isSameOrBefore(v.effectiveFrom, v.effectiveTo, "day"), {
    message: "effectiveFrom must be <= effectiveTo",
    path: ["effectiveTo"],
  });

export const updateTreatySchema = createTreatySchema;
