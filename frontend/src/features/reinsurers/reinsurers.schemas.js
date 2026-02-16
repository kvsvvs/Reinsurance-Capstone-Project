// src/features/reinsurers/reinsurers.schemas.js
"use strict";

import { z } from "zod";

/**
 * reinsurers.schemas.js
 * Contract: name, code, country, rating, contactEmail, status?
 */

export const createReinsurerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  code: z.string().min(2, "Code must be at least 2 characters"),
  country: z.string().min(2, "Country is required"),
  rating: z.string().min(1, "Rating is required"),
  contactEmail: z.string().email("Enter a valid email"),
  status: z.string().optional(),
});
