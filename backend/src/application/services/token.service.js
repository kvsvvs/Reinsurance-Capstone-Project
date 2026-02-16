// src/application/services/token.service.js
"use strict";

const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const env = require("../../config/env");
const AuthError = require("../../shared/errors/AuthError");
const ValidationError = require("../../shared/errors/ValidationError");

function _assertSecret(secret, label) {
  if (!secret || typeof secret !== "string" || secret.length < 32) {
    throw new ValidationError({
      code: "INVALID_SECRET",
      message: `${label} must be at least 32 characters`,
    });
  }
}

_assertSecret(env.JWT_ACCESS_SECRET, "JWT_ACCESS_SECRET");
_assertSecret(env.JWT_REFRESH_SECRET, "JWT_REFRESH_SECRET");

function _nowEpochSeconds() {
  return Math.floor(Date.now() / 1000);
}

function signAccessToken({ userId, role, permissions = [], meta = {} }) {
  if (!userId)
    throw new ValidationError({
      code: "USER_ID_REQUIRED",
      message: "userId is required",
    });

  const payload = {
    sub: String(userId),
    role: role || undefined,
    perms: Array.isArray(permissions) ? permissions : [],
    ...meta,
  };

  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    algorithm: "HS256",
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    issuer: "insurance-reinsurance-backend",
    audience: "insurance-ui",
  });
}

function signRefreshToken({ userId, meta = {} }) {
  if (!userId)
    throw new ValidationError({
      code: "USER_ID_REQUIRED",
      message: "userId is required",
    });

  const payload = {
    sub: String(userId),
    typ: "refresh",
    ...meta,
  };

  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    algorithm: "HS256",
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    issuer: "insurance-reinsurance-backend",
    audience: "insurance-ui",
  });
}

function verifyAccessToken(token) {
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      algorithms: ["HS256"],
      issuer: "insurance-reinsurance-backend",
      audience: "insurance-ui",
    });

    return {
      userId: decoded.sub,
      role: decoded.role || null,
      permissions: Array.isArray(decoded.perms) ? decoded.perms : [],
      issuedAt: decoded.iat,
      expiresAt: decoded.exp,
      raw: decoded,
    };
  } catch (err) {
    throw new AuthError({
      code: "ACCESS_TOKEN_INVALID",
      message: "Access token is invalid or expired",
      details: { reason: err?.name || "JWT_ERROR" },
      cause: err,
    });
  }
}

function verifyRefreshToken(token) {
  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET, {
      algorithms: ["HS256"],
      issuer: "insurance-reinsurance-backend",
      audience: "insurance-ui",
    });

    if (decoded.typ !== "refresh") {
      throw new AuthError({
        code: "REFRESH_TOKEN_INVALID",
        message: "Invalid refresh token type",
      });
    }

    return {
      userId: decoded.sub,
      issuedAt: decoded.iat,
      expiresAt: decoded.exp,
      raw: decoded,
    };
  } catch (err) {
    throw new AuthError({
      code: "REFRESH_TOKEN_INVALID",
      message: "Refresh token is invalid or expired",
      details: { reason: err?.name || "JWT_ERROR" },
      cause: err,
    });
  }
}

function hashToken(token) {
  if (!token || typeof token !== "string") {
    throw new ValidationError({
      code: "TOKEN_REQUIRED",
      message: "token is required",
    });
  }
  return crypto.createHash("sha256").update(token, "utf8").digest("hex");
}

function decodeWithoutVerify(token) {
  const decoded = jwt.decode(token);
  if (!decoded || typeof decoded !== "object") return null;
  return decoded;
}

function expToDate(expEpochSeconds) {
  if (!Number.isFinite(expEpochSeconds)) return null;
  return new Date(expEpochSeconds * 1000);
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
  decodeWithoutVerify,
  expToDate,
  _nowEpochSeconds,
};
