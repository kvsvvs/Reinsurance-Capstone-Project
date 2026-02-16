// src/application/usecases/users/updateUserStatus.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const NotFoundError = require("../../../shared/errors/NotFoundError");
const ConflictError = require("../../../shared/errors/ConflictError");

const UserRepository = require("../../../infrastructure/db/repositories/UserRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

/**
 * Usecase: Update User Status (ACTIVE/INACTIVE)
 * - Disables login when INACTIVE
 * - Audit logs UPDATE
 *
 * Note: We protect against self-deactivation for safety.
 */
module.exports = async function updateUserStatusUsecase({
  userId,
  status,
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

  const nextStatus = String(status || "").toUpperCase();
  if (!["ACTIVE", "INACTIVE"].includes(nextStatus)) {
    throw new ValidationError({
      code: "INVALID_STATUS",
      message: "status must be ACTIVE or INACTIVE",
    });
  }

  // Safety: prevent self-deactivation (typical admin UX guard)
  if (String(userId) === String(actor.id) && nextStatus === "INACTIVE") {
    throw new ConflictError({
      code: "CANNOT_DEACTIVATE_SELF",
      message: "You cannot deactivate your own account",
      details: { userId, actorId: actor.id },
    });
  }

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

    const oldValue = { status: user.status };
    const updated = await UserRepository.updateById(
      userId,
      { status: nextStatus },
      { actorId: actor.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "USER",
        entityId: updated.id,
        action: "UPDATE",
        oldValue,
        newValue: { status: updated.status },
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
