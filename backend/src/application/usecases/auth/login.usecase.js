// src/application/usecases/auth/login.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const AuthError = require("../../../shared/errors/AuthError");
const NotFoundError = require("../../../shared/errors/NotFoundError");

const UserRepository = require("../../../infrastructure/db/repositories/UserRepository");
const RefreshTokenRepository = require("../../../infrastructure/db/repositories/RefreshTokenRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const { verifyPassword } = require("../../services/password.service");
const {
  getEffectivePermissions,
} = require("../../services/permission.service");
const tokenService = require("../../services/token.service");

module.exports = async function loginUsecase({
  email,
  password,
  requestContext = {},
} = {}) {
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();
  const pwd = String(password || "");

  if (!normalizedEmail || !normalizedEmail.includes("@")) {
    throw new ValidationError({
      code: "INVALID_EMAIL",
      message: "email must be valid",
    });
  }
  if (!pwd) {
    throw new ValidationError({
      code: "PASSWORD_REQUIRED",
      message: "password is required",
    });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const user = await UserRepository.findByEmail(normalizedEmail, {
      session,
      includeDeleted: false,
      selectPasswordHash: true,
    });
    if (!user) {
      // avoid leaking which part failed
      throw new AuthError({
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      });
    }

    if (user.status !== "ACTIVE") {
      throw new AuthError({
        code: "USER_INACTIVE",
        message: "Your account is inactive. Please contact an administrator.",
      });
    }

    const ok = await verifyPassword(pwd, user.passwordHash);
    if (!ok) {
      throw new AuthError({
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      });
    }

    const effectivePermissions = getEffectivePermissions(user);

    const accessToken = tokenService.signAccessToken({
      userId: user.id,
      role: user.role,
      permissions: effectivePermissions,
      meta: { uname: user.username },
    });

    const refreshToken = tokenService.signRefreshToken({
      userId: user.id,
      meta: { uname: user.username },
    });

    const refreshHash = tokenService.hashToken(refreshToken);
    const decodedRefresh = tokenService.decodeWithoutVerify(refreshToken);
    const refreshExpiresAt = tokenService.expToDate(decodedRefresh?.exp);

    await RefreshTokenRepository.create(
      {
        userId: user.id,
        tokenHash: refreshHash,
        expiresAt: refreshExpiresAt,
        ipAddress: requestContext.ipAddress || null,
        userAgent: requestContext.userAgent || null,
        revokedAt: null,
        replacedByTokenHash: null,
      },
      { actorId: user.id, session }, // actor is the user themselves on login
    );

    await UserRepository.updateById(
      user.id,
      { lastLoginAt: new Date() },
      { actorId: user.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "USER",
        entityId: user.id,
        action: "UPDATE",
        oldValue: { lastLoginAt: user.lastLoginAt || null },
        newValue: { lastLoginAt: new Date() },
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
        permissions: effectivePermissions, // effective permissions for UI
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
