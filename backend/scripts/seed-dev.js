// scripts/seed-dev.js
"use strict";

/**
 * Seed dev/demo data into MongoDB for the Insurance & Reinsurance system.
 *
 * Usage:
 *   node scripts/seed-dev.js --yes
 *   node scripts/seed-dev.js --yes --fresh   (clears collections before seeding)
 *
 * Env:
 *   MONGO_URI=mongodb://localhost:27017/insurance_reinsurance
 *   ADMIN_EMAIL=admin@demo.com
 *   ADMIN_PASSWORD=Admin@12345
 *
 * What it seeds:
 * - Users (ADMIN, UNDERWRITER, CLAIMS_ADJUSTER, REINSURANCE_ANALYST)
 * - Reinsurers (A, B)
 * - Treaties (quota share example)
 * - Sample Policies + Claims (light set)
 *
 * Notes:
 * - This script is intentionally independent of backend code, but matches the schema shape.
 */

const dotenv = require("dotenv");
dotenv.config({ path: process.env.DOTENV_PATH || ".env.local" });

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

function hasFlag(flag) {
  return process.argv.includes(`--${flag}`);
}

function requiredEnv(key) {
  const v = process.env[key];
  if (!v) throw new Error(`Missing required env: ${key}`);
  return v;
}

function now() {
  return new Date();
}

function addDays(d, days) {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

function printHeader(title) {
  // eslint-disable-next-line no-console
  console.log(`\n=== ${title} ===\n`);
}

function normalizeEmail(v) {
  return String(v || "")
    .trim()
    .toLowerCase();
}

async function connect() {
  const uri = requiredEnv("MONGO_URI");
  await mongoose.connect(uri, { autoIndex: true });
  return mongoose.connection;
}

/**
 * Minimal models (schemas) for seeding only.
 * Keep aligned with backend collections.
 */
function getModels(conn) {
  const UserSchema = new mongoose.Schema(
    {
      username: { type: String, required: true, trim: true },
      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        index: true,
        unique: true,
      },
      passwordHash: { type: String, required: true },
      role: {
        type: String,
        required: true,
        enum: [
          "UNDERWRITER",
          "CLAIMS_ADJUSTER",
          "REINSURANCE_ANALYST",
          "ADMIN",
        ],
      },
      permissions: { type: [String], default: [] },
      status: {
        type: String,
        required: true,
        enum: ["ACTIVE", "INACTIVE"],
        default: "ACTIVE",
      },
      lastLoginAt: { type: Date, default: null },
      isDeleted: { type: Boolean, default: false },
      deletedAt: { type: Date, default: null },
    },
    { timestamps: true, collection: "users" },
  );

  const ReinsurerSchema = new mongoose.Schema(
    {
      name: { type: String, required: true },
      code: { type: String, required: true, unique: true, index: true },
      country: { type: String, required: true },
      rating: { type: String, required: true, enum: ["AAA", "AA", "A", "BBB"] },
      contactEmail: { type: String, required: true },
      status: {
        type: String,
        required: true,
        enum: ["ACTIVE", "INACTIVE"],
        default: "ACTIVE",
      },
      isDeleted: { type: Boolean, default: false },
      deletedAt: { type: Date, default: null },
    },
    { timestamps: true, collection: "reinsurers" },
  );

  const TreatySchema = new mongoose.Schema(
    {
      treatyName: { type: String, required: true },
      treatyType: {
        type: String,
        required: true,
        enum: ["QUOTA_SHARE", "SURPLUS"],
      },
      reinsurerId: { type: mongoose.Schema.Types.ObjectId, required: true },
      sharePercentage: { type: Number, required: true },
      retentionLimit: { type: Number, required: true },
      treatyLimit: { type: Number, required: true },
      applicableLOBs: { type: [String], required: true },
      effectiveFrom: { type: Date, required: true },
      effectiveTo: { type: Date, required: true },
      status: {
        type: String,
        required: true,
        enum: ["ACTIVE", "EXPIRED"],
        default: "ACTIVE",
      },
      priority: { type: Number, default: 1 },
      isDeleted: { type: Boolean, default: false },
      deletedAt: { type: Date, default: null },
    },
    { timestamps: true, collection: "treaties" },
  );

  const PolicySchema = new mongoose.Schema(
    {
      policyNumber: { type: String, required: true, unique: true, index: true },
      insuredName: { type: String, required: true },
      insuredType: {
        type: String,
        required: true,
        enum: ["INDIVIDUAL", "CORPORATE"],
      },
      lineOfBusiness: {
        type: String,
        required: true,
        enum: ["HEALTH", "MOTOR", "LIFE", "PROPERTY"],
      },
      sumInsured: { type: Number, required: true },
      premium: { type: Number, required: true },
      retentionLimit: { type: Number, default: 0 },
      riskCategory: { type: String, default: "STANDARD" },
      status: {
        type: String,
        required: true,
        enum: ["DRAFT", "ACTIVE", "SUSPENDED", "EXPIRED"],
        default: "DRAFT",
      },
      effectiveFrom: { type: Date, required: true },
      effectiveTo: { type: Date, required: true },
      createdBy: { type: mongoose.Schema.Types.ObjectId, required: true },
      approvedBy: { type: mongoose.Schema.Types.ObjectId, default: null },
      isDeleted: { type: Boolean, default: false },
      deletedAt: { type: Date, default: null },
    },
    { timestamps: true, collection: "policies" },
  );

  const ClaimSchema = new mongoose.Schema(
    {
      claimNumber: { type: String, required: true, unique: true, index: true },
      policyId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true,
      },
      claimAmount: { type: Number, required: true },
      approvedAmount: { type: Number, default: null },
      status: {
        type: String,
        required: true,
        enum: ["SUBMITTED", "IN_REVIEW", "APPROVED", "REJECTED", "SETTLED"],
        default: "SUBMITTED",
      },
      incidentDate: { type: Date, required: true },
      reportedDate: { type: Date, required: true },
      handledBy: { type: mongoose.Schema.Types.ObjectId, default: null },
      remarks: { type: String, default: "" },
      isDeleted: { type: Boolean, default: false },
      deletedAt: { type: Date, default: null },
    },
    { timestamps: true, collection: "claims" },
  );

  // Overwrite safe
  const User = conn.models.User || conn.model("User", UserSchema);
  const Reinsurer =
    conn.models.Reinsurer || conn.model("Reinsurer", ReinsurerSchema);
  const Treaty = conn.models.Treaty || conn.model("Treaty", TreatySchema);
  const Policy = conn.models.Policy || conn.model("Policy", PolicySchema);
  const Claim = conn.models.Claim || conn.model("Claim", ClaimSchema);

  return { User, Reinsurer, Treaty, Policy, Claim };
}

async function clearForFresh(conn) {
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
  const existing = await conn.db.listCollections().toArray();
  const names = new Set(existing.map((c) => c.name));
  for (const c of collections) {
    if (!names.has(c)) continue;
    await conn.db.collection(c).deleteMany({});
  }
}

function policyNo(n) {
  return `POL-${String(n).padStart(6, "0")}`;
}

function claimNo(n) {
  return `CLM-${String(n).padStart(6, "0")}`;
}

async function run() {
  printHeader("Seed Dev Data");

  if (!hasFlag("yes")) {
    // eslint-disable-next-line no-console
    console.error("Refusing to run without confirmation. Re-run with: --yes");
    process.exit(2);
  }

  const conn = await connect();

  if (hasFlag("fresh")) {
    // eslint-disable-next-line no-console
    console.log("⚠️  --fresh enabled: clearing collections...");
    await clearForFresh(conn);
  }

  const { User, Reinsurer, Treaty, Policy, Claim } = getModels(conn);

  // --- Users
  const adminEmail = normalizeEmail(
    process.env.ADMIN_EMAIL || "admin@demo.com",
  );
  const adminPassword = String(process.env.ADMIN_PASSWORD || "Admin@12345");
  if (adminPassword.length < 8)
    throw new Error("ADMIN_PASSWORD must be at least 8 chars");

  const passwordHashAdmin = await bcrypt.hash(adminPassword, 12);
  const passwordHashCommon = await bcrypt.hash("Welcome@123", 12);

  const usersSeed = [
    {
      username: "admin",
      email: adminEmail,
      passwordHash: passwordHashAdmin,
      role: "ADMIN",
      permissions: ["*"],
      status: "ACTIVE",
    },
    {
      username: "underwriter",
      email: "underwriter@demo.com",
      passwordHash: passwordHashCommon,
      role: "UNDERWRITER",
      permissions: [],
      status: "ACTIVE",
    },
    {
      username: "adjuster",
      email: "adjuster@demo.com",
      passwordHash: passwordHashCommon,
      role: "CLAIMS_ADJUSTER",
      permissions: [],
      status: "ACTIVE",
    },
    {
      username: "reinsurance",
      email: "reinsurance@demo.com",
      passwordHash: passwordHashCommon,
      role: "REINSURANCE_ANALYST",
      permissions: [],
      status: "ACTIVE",
    },
  ];

  const upsertedUsers = [];
  for (const u of usersSeed) {
    const doc = await User.findOneAndUpdate(
      { email: u.email },
      { $set: { ...u, updatedAt: now() }, $setOnInsert: { createdAt: now() } },
      { upsert: true, new: true },
    );
    upsertedUsers.push(doc);
  }

  const admin = upsertedUsers.find((u) => u.role === "ADMIN");
  const underwriter = upsertedUsers.find((u) => u.role === "UNDERWRITER");
  const adjuster = upsertedUsers.find((u) => u.role === "CLAIMS_ADJUSTER");

  // --- Reinsurers
  const reinsurersSeed = [
    {
      name: "Reinsurer A",
      code: "RE-A",
      country: "IN",
      rating: "AAA",
      contactEmail: "contact@re-a.com",
      status: "ACTIVE",
    },
    {
      name: "Reinsurer B",
      code: "RE-B",
      country: "SG",
      rating: "AA",
      contactEmail: "contact@re-b.com",
      status: "ACTIVE",
    },
  ];

  const reinsurers = [];
  for (const r of reinsurersSeed) {
    const doc = await Reinsurer.findOneAndUpdate(
      { code: r.code },
      { $set: { ...r, updatedAt: now() }, $setOnInsert: { createdAt: now() } },
      { upsert: true, new: true },
    );
    reinsurers.push(doc);
  }

  const reA = reinsurers.find((r) => r.code === "RE-A");
  const reB = reinsurers.find((r) => r.code === "RE-B");

  // --- Treaties (example: quota share)
  const today = now();
  const nextYear = addDays(today, 365);

  const treatiesSeed = [
    {
      treatyName: "QS Health 40% - Reinsurer A",
      treatyType: "QUOTA_SHARE",
      reinsurerId: reA._id,
      sharePercentage: 40,
      retentionLimit: 5000000, // 50L retention example
      treatyLimit: 200000000, // 20Cr treaty cap
      applicableLOBs: ["HEALTH"],
      effectiveFrom: today,
      effectiveTo: nextYear,
      status: "ACTIVE",
      priority: 1,
    },
    {
      treatyName: "QS Health 20% - Reinsurer B",
      treatyType: "QUOTA_SHARE",
      reinsurerId: reB._id,
      sharePercentage: 20,
      retentionLimit: 5000000,
      treatyLimit: 100000000,
      applicableLOBs: ["HEALTH"],
      effectiveFrom: today,
      effectiveTo: nextYear,
      status: "ACTIVE",
      priority: 2,
    },
  ];

  for (const t of treatiesSeed) {
    await Treaty.findOneAndUpdate(
      { treatyName: t.treatyName },
      { $set: { ...t, updatedAt: now() }, $setOnInsert: { createdAt: now() } },
      { upsert: true, new: true },
    );
  }

  // --- Policies
  const policiesSeed = [
    {
      policyNumber: policyNo(1),
      insuredName: "Kartikeya Singh",
      insuredType: "INDIVIDUAL",
      lineOfBusiness: "HEALTH",
      sumInsured: 8000000, // 80L
      premium: 85000,
      retentionLimit: 5000000,
      riskCategory: "STANDARD",
      status: "ACTIVE",
      effectiveFrom: today,
      effectiveTo: nextYear,
      createdBy: underwriter._id,
      approvedBy: admin._id,
    },
    {
      policyNumber: policyNo(2),
      insuredName: "Acme Manufacturing Pvt Ltd",
      insuredType: "CORPORATE",
      lineOfBusiness: "PROPERTY",
      sumInsured: 30000000, // 3Cr
      premium: 450000,
      retentionLimit: 10000000,
      riskCategory: "HIGH",
      status: "ACTIVE",
      effectiveFrom: today,
      effectiveTo: nextYear,
      createdBy: underwriter._id,
      approvedBy: admin._id,
    },
  ];

  const policies = [];
  for (const p of policiesSeed) {
    const doc = await Policy.findOneAndUpdate(
      { policyNumber: p.policyNumber },
      { $set: { ...p, updatedAt: now() }, $setOnInsert: { createdAt: now() } },
      { upsert: true, new: true },
    );
    policies.push(doc);
  }

  // --- Claims
  const claimsSeed = [
    {
      claimNumber: claimNo(1),
      policyId: policies[0]._id,
      claimAmount: 250000,
      approvedAmount: 200000,
      status: "APPROVED",
      incidentDate: addDays(today, -15),
      reportedDate: addDays(today, -14),
      handledBy: adjuster._id,
      remarks: "Hospitalization claim review completed.",
    },
    {
      claimNumber: claimNo(2),
      policyId: policies[0]._id,
      claimAmount: 120000,
      approvedAmount: null,
      status: "IN_REVIEW",
      incidentDate: addDays(today, -3),
      reportedDate: addDays(today, -2),
      handledBy: adjuster._id,
      remarks: "Pending documents verification.",
    },
  ];

  for (const c of claimsSeed) {
    await Claim.findOneAndUpdate(
      { claimNumber: c.claimNumber },
      { $set: { ...c, updatedAt: now() }, $setOnInsert: { createdAt: now() } },
      { upsert: true, new: true },
    );
  }

  // eslint-disable-next-line no-console
  console.log("✅ Seed complete.\n");
  // eslint-disable-next-line no-console
  console.log("Login credentials (demo):");
  // eslint-disable-next-line no-console
  console.table([
    { role: "ADMIN", email: adminEmail, password: adminPassword },
    {
      role: "UNDERWRITER",
      email: "underwriter@demo.com",
      password: "Welcome@123",
    },
    {
      role: "CLAIMS_ADJUSTER",
      email: "adjuster@demo.com",
      password: "Welcome@123",
    },
    {
      role: "REINSURANCE_ANALYST",
      email: "reinsurance@demo.com",
      password: "Welcome@123",
    },
  ]);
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
