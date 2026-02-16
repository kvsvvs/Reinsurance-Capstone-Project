// src/features/auth/auth.schemas.js
"use strict";

import { z } from "zod";

/**
 * auth.schemas.js
 * Mirrors backend validator expectations:
 * - email must be valid
 * - password must be >= 8 chars (per your backend rule)
 */

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
