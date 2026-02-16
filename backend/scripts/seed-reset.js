// scripts/seed-reset.js
"use strict";

/**
 * Reset dev database collections for the Insurance & Reinsurance demo.
 *
 * Usage:
 *   node scripts/seed-reset.js --yes
 *
 * Env:
 *   MONGO_URI=mongodb://localhost:27017/insurance_reinsurance
 *
 * Notes:
 * - This script DROPS/clears core collections. Use only on dev.
 * - We intentionally keep this script independent of backend code.
 */

const dotenv = require("dotenv");
dotenv.config({ path: process.env.DOTENV_PATH || ".env.local" });

const mongoose = require("mongoose");

function hasFlag(flag) {
  return process.argv.includes(`--${flag}`);
}

function requiredEnv(key) {
  const v = process.env[key];
  if (!v) throw new Error(`Missing required env: ${key}`);
  return v;
}

function printHeader(title) {
  // eslint-disable-next-line no-console
  console.log(`\n=== ${title} ===\n`);
}

async function connect() {
  const uri = requiredEnv("MONGO_URI");
  await mongoose.connect(uri);
  return mongoose.connection;
}

async function clearCollections(conn, names) {
  const existing = await conn.db.listCollections().toArray();
  const existingNames = new Set(existing.map((c) => c.name));

  const results = [];
  for (const name of names) {
    if (!existingNames.has(name)) {
      results.push({ name, action: "SKIP", reason: "not found" });
      continue;
    }
    // Prefer deleteMany over drop to avoid losing indexes in dev (but you can switch to drop if desired)
    const r = await conn.db.collection(name).deleteMany({});
    results.push({ name, action: "CLEARED", deleted: r.deletedCount });
  }
  return results;
}

async function run() {
  printHeader("Seed Reset");

  if (!hasFlag("yes")) {
    // eslint-disable-next-line no-console
    console.error("Refusing to run without confirmation. Re-run with: --yes");
    process.exit(2);
  }

  const conn = await connect();

  const collections = [
    "users",
    "policies",
    "claims",
    "reinsurers",
    "treaties",
    "risk_allocations",
    "audit_logs",
    "refresh_tokens",
  ];

  const results = await clearCollections(conn, collections);

  // eslint-disable-next-line no-console
  console.table(results);

  // eslint-disable-next-line no-console
  console.log("✅ Reset complete.");
}

run()
  .then(() => mongoose.disconnect())
  .catch(async (err) => {
    // eslint-disable-next-line no-console
    console.error("❌ Failed:", err?.message || err);
    try {
      await mongoose.disconnect();
    } catch {}
    process.exit(1);
  });
