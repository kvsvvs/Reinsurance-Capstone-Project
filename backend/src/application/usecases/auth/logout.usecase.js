// src/application/usecases/auth/logout.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");

const RefreshTokenRepository = require("../../../infrastructure/db/repositories/RefreshTokenRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");
const tokenService = require("../../services/token.service");


module.exports = async function logoutUsecase({
  refreshToken = null,
  allDevices = false,
  actor,
  requestContext = {},
} = {}) {
  if (!actor?.id)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "actor.id is required",
    });

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = actor.id;

    if (allDevices) {
      await RefreshTokenRepository.revokeAllForUser(userId, {
        actorId: userId,
        session,
        reason: "LOGOUT_ALL_DEVICES",
      });
    } else if (refreshToken) {
      const hash = tokenService.hashToken(String(refreshToken));
      await RefreshTokenRepository.revokeByHash(hash, {
        actorId: userId,
        session,
        reason: "LOGOUT",
      });
    } else {
      // No refresh token provided: still succeed (idempotent)
      // Some clients only delete cookies without sending token.
    }

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "USER",
        entityId: userId,
        action: "UPDATE",
        oldValue: null,
        newValue: { note: allDevices ? "Logout all devices" : "Logout" },
        performedBy: userId,
        performedAt: new Date(),
        ipAddress: requestContext.ipAddress || null,
        userAgent: requestContext.userAgent || null,
      },
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    return { success: true };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
