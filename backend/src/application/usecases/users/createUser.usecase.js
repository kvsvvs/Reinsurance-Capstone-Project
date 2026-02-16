// src/application/usecases/users/createUser.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const ConflictError = require("../../../shared/errors/ConflictError");
const NotFoundError = require("../../../shared/errors/NotFoundError");

const UserRepository = require("../../../infrastructure/db/repositories/UserRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const { hashPassword } = require("../../services/password.service");
const { getRolePermissions } = require("../../services/permission.service");

const { ROLE_VALUES } = require("../../../shared/constants/roles");
const { PERMISSION_VALUES } = require("../../../shared/constants/permissions");

/**
 * Usecase: Create Internal User
 * - Creates a system user (not a customer)
 * - Enforces uniqueness (email, username)
 * - Stores passwordHash (bcrypt)
 * - Sets permissions:
 *    - baseline role permissions + optional extra permissions (deduped)
 * - Audit logs CREATE
 *
 * @param {Object} params
 * @param {Object} params.payload
 * @param {string} params.payload.username
 * @param {string} params.payload.email
 * @param {string} params.payload.password
 * @param {string} params.payload.role
 * @param {string[]} [params.payload.permissions] - optional extra permissions
 * @param {Object} params.actor - { id }
 * @param {Object} [params.requestContext] - { requestId, ipAddress, userAgent }
 */
module.exports = async function createUserUsecase({
  payload,
  actor,
  requestContext = {},
} = {}) {
  if (!actor?.id)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "actor.id is required",
    });
  if (!payload || typeof payload !== "object")
    throw new ValidationError({
      code: "PAYLOAD_REQUIRED",
      message: "payload is required",
    });

  const username = String(payload.username || "").trim();
  const email = String(payload.email || "")
    .trim()
    .toLowerCase();
  const password = String(payload.password || "");
  const role = String(payload.role || "")
    .trim()
    .toUpperCase();

  if (username.length < 3)
    throw new ValidationError({
      code: "INVALID_USERNAME",
      message: "username must be at least 3 characters",
    });
  if (!email.includes("@"))
    throw new ValidationError({
      code: "INVALID_EMAIL",
      message: "email must be valid",
    });
  if (!ROLE_VALUES.includes(role)) {
    throw new ValidationError({
      code: "INVALID_ROLE",
      message: `role must be one of: ${ROLE_VALUES.join(", ")}`,
    });
  }

  const extraPerms = Array.isArray(payload.permissions)
    ? payload.permissions
    : [];
  if (extraPerms.some((p) => !PERMISSION_VALUES.includes(p))) {
    throw new ValidationError({
      code: "INVALID_PERMISSIONS",
      message: "permissions contains invalid permission keys",
    });
  }

  const baseline = getRolePermissions(role);
  const permissions = Array.from(new Set([...baseline, ...extraPerms]));

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const existingByEmail = await UserRepository.findByEmail(email, {
      session,
      includeDeleted: true,
    });
    if (existingByEmail) {
      throw new ConflictError({
        code: "EMAIL_ALREADY_EXISTS",
        message: "A user with this email already exists",
        details: { email },
      });
    }

    const existingByUsername = await UserRepository.findByUsername(username, {
      session,
      includeDeleted: true,
    });
    if (existingByUsername) {
      throw new ConflictError({
        code: "USERNAME_ALREADY_EXISTS",
        message: "A user with this username already exists",
        details: { username },
      });
    }

    const passwordHash = await hashPassword(password);

    const user = await UserRepository.create(
      {
        username,
        email,
        passwordHash,
        role,
        permissions,
        status: "ACTIVE",
        lastLoginAt: null,
      },
      { actorId: actor.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "USER",
        entityId: user.id,
        action: "CREATE",
        oldValue: null,
        newValue: {
          username: user.username,
          email: user.email,
          role: user.role,
          permissions: user.permissions,
          status: user.status,
        },
        performedBy: actor.id,
        performedAt: new Date(),
        ipAddress: requestContext.ipAddress || null,
        userAgent: requestContext.userAgent || null,
      },
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    // Never return passwordHash
    const safeUser = user.toObject?.() ? user.toObject() : { ...user };
    delete safeUser.passwordHash;

    return { user: safeUser };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
