"use strict";

const path = require("path");
const dotenv = require("dotenv");
const { z } = require("zod");

// Load environment variables.
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const NODE_ENV_VALUES = ["development", "test", "production"];

const EnvSchema = z
  .object({
    NODE_ENV: z.enum(NODE_ENV_VALUES).default("development"),

    PORT: z
      .string()
      .default("4000")
      .transform((v) => Number(v))
      .refine((v) => Number.isInteger(v) && v > 0 && v < 65536, {
        message: "PORT must be a valid TCP port number",
      }),

    BASE_URL: z.string().optional(),

    // Mongo
    MONGO_URI: z.string().min(1, "MONGO_URI is required"),
    MONGO_DB_NAME: z.string().min(1).default("insurance_reinsurance"),

    // Auth / JWT
    JWT_ACCESS_SECRET: z
      .string()
      .min(32, "JWT_ACCESS_SECRET must be at least 32 chars"),
    JWT_REFRESH_SECRET: z
      .string()
      .min(32, "JWT_REFRESH_SECRET must be at least 32 chars"),
    JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
    JWT_REFRESH_EXPIRES_IN: z.string().default("30d"),

    // Security / CORS
    CORS_ORIGINS: z
      .string()
      .default("http://localhost:3000")
      .transform((v) =>
        v
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      ),

    // Rate limiting (global)
    RATE_LIMIT_WINDOW_MS: z
      .string()
      .default("60000")
      .transform((v) => Number(v))
      .refine((v) => Number.isFinite(v) && v >= 1000, {
        message: "RATE_LIMIT_WINDOW_MS must be >= 1000",
      }),

    RATE_LIMIT_MAX: z
      .string()
      .default("300")
      .transform((v) => Number(v))
      .refine((v) => Number.isFinite(v) && v > 0, {
        message: "RATE_LIMIT_MAX must be a positive number",
      }),

    // Logging
    LOG_LEVEL: z.string().default("info"),
    LOG_HTTP: z
      .string()
      .default("true")
      .transform((v) => v.toLowerCase() === "true"),

    // Optional: encryption for sensitive fields (if you implement later)
    FIELD_ENCRYPTION_KEY: z.string().optional(),
  })
  .strict();

function formatZodError(error) {
  const issues = error.issues ?? [];
  return issues
    .map((i) => {
      const key = i.path.join(".") || "(root)";
      return `- ${key}: ${i.message}`;
    })
    .join("\n");
}

const parsed = EnvSchema.safeParse({
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.PORT,
  BASE_URL: process.env.BASE_URL,

  MONGO_URI: process.env.MONGO_URI,
  MONGO_DB_NAME: process.env.MONGO_DB_NAME,

  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN,

  CORS_ORIGINS: process.env.CORS_ORIGINS,

  RATE_LIMIT_WINDOW_MS: process.env.RATE_LIMIT_WINDOW_MS,
  RATE_LIMIT_MAX: process.env.RATE_LIMIT_MAX,

  LOG_LEVEL: process.env.LOG_LEVEL,
  LOG_HTTP: process.env.LOG_HTTP,

  FIELD_ENCRYPTION_KEY: process.env.FIELD_ENCRYPTION_KEY,
});

if (!parsed.success) {
  // Fail-fast is a best practice for backend services.
  // It prevents booting into a partially configured state.
  // eslint-disable-next-line no-console
  console.error(
    "❌ Invalid environment configuration:\n" + formatZodError(parsed.error),
  );
  process.exit(1);
}

const env = parsed.data;

// Derived / convenience flags
env.IS_PROD = env.NODE_ENV === "production";
env.IS_TEST = env.NODE_ENV === "test";
env.IS_DEV = env.NODE_ENV === "development";

module.exports = env;
