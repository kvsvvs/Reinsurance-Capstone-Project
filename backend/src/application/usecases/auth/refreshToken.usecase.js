// src/application/usecases/auth/refreshToken.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const AuthError = require("../../../shared/errors/AuthError");

const UserRepository = require("../../../infrastructure/db/repositories/UserRepository");
const RefreshTokenRepository = require("../../../infrastructure/db/repositories/RefreshTokenRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const {
  getEffectivePermissions,
} = require("../../services/permission.service");
const tokenService = require("../../services/token.service");

module.exports = async function refreshTokenUsecase({
  refreshToken,
  requestContext = {},
} = {}) {
  const rt = String(refreshToken || "");
  if (!rt) {
    throw new ValidationError({
      code: "REFRESH_TOKEN_REQUIRED",
      message: "refreshToken is required",
    });
  }

  // Verify JWT first (fast fail)
  const decoded = tokenService.verifyRefreshToken(rt);
  const userId = decoded.userId;

  const tokenHash = tokenService.hashToken(rt);

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const tokenRecord = await RefreshTokenRepository.findByHash(tokenHash, {
      session,
      includeDeleted: false,
    });

    if (!tokenRecord) {
      throw new AuthError({
        code: "REFRESH_TOKEN_REVOKED",
        message: "Refresh token is invalid",
      });
    }

    if (tokenRecord.revokedAt) {
      // rotation reuse detection: if a revoked token is presented, revoke entire family (optional)
      // For demo: revoke all tokens for user to be safe.
      await RefreshTokenRepository.revokeAllForUser(tokenRecord.userId, {
        actorId: tokenRecord.userId,
        session,
        reason: "TOKEN_REUSE_DETECTED",
      });

      throw new AuthError({
        code: "REFRESH_TOKEN_REUSE",
        message: "Refresh token was already used. Please login again.",
      });
    }

    const now = new Date();
    if (tokenRecord.expiresAt && tokenRecord.expiresAt <= now) {
      await RefreshTokenRepository.revokeByHash(tokenHash, {
        actorId: tokenRecord.userId,
        session,
        reason: "TOKEN_EXPIRED",
      });
      throw new AuthError({
        code: "REFRESH_TOKEN_EXPIRED",
        message: "Refresh token expired. Please login again.",
      });
    }

    // Ensure subject matches (extra safety)
    if (String(tokenRecord.userId) !== String(userId)) {
      throw new AuthError({
        code: "REFRESH_TOKEN_INVALID",
        message: "Refresh token invalid",
      });
    }

    const user = await UserRepository.findById(userId, {
      session,
      includeDeleted: false,
    });
    if (!user) {
      throw new AuthError({
        code: "USER_NOT_FOUND",
        message: "User not found",
      });
    }
    if (user.status !== "ACTIVE") {
      throw new AuthError({
        code: "USER_INACTIVE",
        message: "Account inactive. Please contact administrator.",
      });
    }

    const effectivePermissions = getEffectivePermissions(user);

    const newAccessToken = tokenService.signAccessToken({
      userId: user.id,
      role: user.role,
      permissions: effectivePermissions,
      meta: { uname: user.username },
    });

    const newRefreshToken = tokenService.signRefreshToken({
      userId: user.id,
      meta: { uname: user.username },
    });

    const newHash = tokenService.hashToken(newRefreshToken);
    const decodedNew = tokenService.decodeWithoutVerify(newRefreshToken);
    const newExpiresAt = tokenService.expToDate(decodedNew?.exp);

    // Revoke old + store new (rotation)
    await RefreshTokenRepository.revokeByHash(tokenHash, {
      actorId: user.id,
      session,
      reason: "ROTATED",
      replacedByTokenHash: newHash,
    });

    await RefreshTokenRepository.create(
      {
        userId: user.id,
        tokenHash: newHash,
        expiresAt: newExpiresAt,
        ipAddress: requestContext.ipAddress || null,
        userAgent: requestContext.userAgent || null,
        revokedAt: null,
        replacedByTokenHash: null,
      },
      { actorId: user.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "USER",
        entityId: user.id,
        action: "UPDATE",
        oldValue: null,
        newValue: { note: "Refresh token rotated" },
        performedBy: user.id,
        performedAt: new Date(),
        ipAddress: requestContext.ipAddress || null,
        userAgent: requestContext.userAgent || null,
      },
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    const safeUser = user.toObject?.() ? user.toObject() : { ...user };
    delete safeUser.passwordHash;

    return {
      user: {
        ...safeUser,
        permissions: effectivePermissions,
      },
      tokens: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      },
    };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
