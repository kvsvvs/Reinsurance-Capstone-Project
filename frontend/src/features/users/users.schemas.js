// src/features/users/users.schemas.js
"use strict";

import { z } from "zod";

/**
 * users.schemas.js
 * Mirrors backend validations (strict):
 * - email valid
 * - password >= 8
 * - username >= 3
 * - role enum (string here, you can lock to your exact backend enum)
 * - permissions: array of strings (keys)
 */

export const createUserSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  role: z.string().min(1, "Role is required"),
  permissions: z.array(z.string()).default([]),
});
