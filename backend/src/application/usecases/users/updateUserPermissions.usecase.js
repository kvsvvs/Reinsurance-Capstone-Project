// src/application/usecases/users/updateUserPermissions.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");
const ConflictError = require("../../../shared/errors/ConflictError");

const UserRepository = require("../../../infrastructure/db/repositories/UserRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const { PERMISSION_VALUES } = require("../../../shared/constants/permissions");
const { getRolePermissions } = require("../../services/permission.service");

/**
 * Usecase: Update User Permissions
 * - Replaces user.permissions with provided set (extra grants), OR
 *   can be interpreted as absolute permissions depending on your governance.
 *
 * We implement enterprise-friendly approach:
 * - Store "extra" permissions beyond role baseline.
 * - Effective permissions = role baseline + extras.
 *
 * This avoids accidentally removing baseline role permissions and keeps RBAC stable.
 */
module.exports = async function updateUserPermissionsUsecase({
  userId,
  permissions,
  actor,
  requestContext = {},
} = {}) {
  if (!actor?.id)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "actor.id is required",
    });
  if (!userId)
    throw new ValidationError({
      code: "USER_ID_REQUIRED",
      message: "userId is required",
    });

  if (!Array.isArray(permissions)) {
    throw new ValidationError({
      code: "INVALID_PERMISSIONS",
      message: "permissions must be an array",
    });
  }
  if (permissions.some((p) => !PERMISSION_VALUES.includes(p))) {
    throw new ValidationError({
      code: "INVALID_PERMISSIONS",
      message: "permissions contains invalid permission keys",
    });
  }

  const nextExtras = Array.from(new Set(permissions));

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const user = await UserRepository.findById(userId, {
      session,
      includeDeleted: true,
    });
    if (!user)
      throw new NotFoundError({
        code: "USER_NOT_FOUND",
        message: "User not found",
        details: { userId },
      });

    // Safety: prevent removing permissions from self in a way that locks out admin capabilities
    if (String(userId) === String(actor.id)) {
      const baseline = new Set(getRolePermissions(user.role));
      const effectiveNext = new Set([...baseline, ...nextExtras]);
      // If you have a defined "ADMIN panel" permission, enforce it here. For demo, prevent empty effective set.
      if (effectiveNext.size === 0) {
        throw new ConflictError({
          code: "CANNOT_LOCK_SELF_OUT",
          message: "You cannot remove all permissions from your own account",
        });
      }
    }

    const oldValue = { permissions: user.permissions || [] };

    const updated = await UserRepository.updateById(
      userId,
      { permissions: nextExtras },
      { actorId: actor.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "USER",
        entityId: updated.id,
        action: "UPDATE",
        oldValue,
        newValue: { permissions: updated.permissions || [] },
        performedBy: actor.id,
        performedAt: new Date(),
        ipAddress: requestContext.ipAddress || null,
        userAgent: requestContext.userAgent || null,
      },
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    const safe = updated.toObject?.() ? updated.toObject() : { ...updated };
    delete safe.passwordHash;

    return { user: safe };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
