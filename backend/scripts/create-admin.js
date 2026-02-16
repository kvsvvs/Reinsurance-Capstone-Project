// scripts/create-admin.js
"use strict";

/**
 * Create (or update) an ADMIN user in MongoDB for local/dev/demo usage.
 *
 * Usage:
 *   node scripts/create-admin.js
 *   node scripts/create-admin.js --email admin@demo.com --password Admin@12345 --username admin --force
 *
 * Env:
 *   MONGO_URI=mongodb://localhost:27017/insurance_reinsurance
 *   ADMIN_EMAIL=admin@gmail.com
 *   ADMIN_PASSWORD=Admin@12345
 *   ADMIN_USERNAME=admin
 */

const dotenv = require("dotenv");
dotenv.config({ path: process.env.DOTENV_PATH || ".env.local" });

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

function arg(name, fallback = null) {
  const idx = process.argv.indexOf(`--${name}`);
  if (idx === -1) return fallback;
  const v = process.argv[idx + 1];
  if (!v || v.startsWith("--")) return fallback;
  return v;
}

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

function normalizeEmail(v) {
  return String(v || "")
    .trim()
    .toLowerCase();
}

function normalizeUsername(v) {
  return String(v || "").trim();
}

function printHeader(title) {
  // eslint-disable-next-line no-console
  console.log(`\n=== ${title} ===\n`);
}

/**
 * Minimal schema mirror for users collection.
 * Keep aligned with backend shape:
 * { username, email, passwordHash, role, permissions, status, lastLoginAt, createdAt, updatedAt }
 */
function getUserModel(conn) {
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
      // Soft deletes are used in backend; keep optional here
      isDeleted: { type: Boolean, default: false },
      deletedAt: { type: Date, default: null },
    },
    { timestamps: true, collection: "users" },
  );

  // Avoid OverwriteModelError if script is run multiple times in same process
  return conn.models.User || conn.model("User", UserSchema);
}

async function connect() {
  const uri = requiredEnv("MONGO_URI");
  await mongoose.connect(uri, { autoIndex: true });
  return mongoose.connection;
}

async function run() {
  printHeader("Create Admin");

  const email = normalizeEmail(
    arg("email", process.env.ADMIN_EMAIL || "admin@demo.com"),
  );
  const password = String(
    arg("password", process.env.ADMIN_PASSWORD || "Admin@12345"),
  );
  const username = normalizeUsername(
    arg("username", process.env.ADMIN_USERNAME || "admin"),
  );
  const force = hasFlag("force");

  if (!email.includes("@")) throw new Error("Invalid email");
  if (password.length < 8) throw new Error("Password must be at least 8 chars");
  if (username.length < 3) throw new Error("Username must be at least 3 chars");

  const conn = await connect();
  const User = getUserModel(conn);

  const existing = await User.findOne({ email }).lean();

  const passwordHash = await bcrypt.hash(password, 12);

  if (!existing) {
    const created = await User.create({
      username,
      email,
      passwordHash,
      role: "ADMIN",
      permissions: ["*"], // keep simple for demo; backend can map '*' to all if you choose
      status: "ACTIVE",
      lastLoginAt: null,
      createdAt: now(),
      updatedAt: now(),
    });

    // eslint-disable-next-line no-console
    console.log("✅ Admin created:", {
      id: String(created._id),
      email: created.email,
      username: created.username,
    });
    return;
  }

  if (!force) {
    // eslint-disable-next-line no-console
    console.log(
      "ℹ️ Admin already exists. Use --force to update password/username/role.",
    );
    // eslint-disable-next-line no-console
    console.log("Existing:", {
      id: String(existing._id),
      email: existing.email,
      username: existing.username,
      role: existing.role,
    });
    return;
  }

  const updated = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        username,
        passwordHash,
        role: "ADMIN",
        status: "ACTIVE",
        updatedAt: now(),
      },
      $setOnInsert: { createdAt: now() },
    },
    { new: true },
  ).lean();

  // eslint-disable-next-line no-console
  console.log("✅ Admin updated:", {
    id: String(updated._id),
    email: updated.email,
    username: updated.username,
  });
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
