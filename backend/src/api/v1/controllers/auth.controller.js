// src/presentation/controllers/auth.controller.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

const loginUsecase = require("../../../application/usecases/auth/login.usecase");
const refreshTokenUsecase = require("../../../application/usecases/auth/refreshToken.usecase");
const logoutUsecase = require("../../../application/usecases/auth/logout.usecase");

function getRequestContext(req) {
  return {
    requestId: req.id || req.headers["x-request-id"] || null,
    ipAddress: req.ip || req.headers["x-forwarded-for"] || null,
    userAgent: req.headers["user-agent"] || null,
  };
}

function sanitizeAuthUser(user) {
  if (!user) return null;
  const u = user?.toObject?.() ? user.toObject() : { ...user };
  delete u.passwordHash;
  return u;
}

async function login(req, res) {
  const { email, password } = req.body || {};
  const result = await loginUsecase({
    email,
    password,
    requestContext: getRequestContext(req),
  });

  // ensure no accidental leakage
  if (result?.user) result.user = sanitizeAuthUser(result.user);

  return res.status(200).json({ success: true, data: result });
}

async function refresh(req, res) {
  const { refreshToken } = req.body || {};
  if (!refreshToken) {
    throw new ValidationError({
      code: "REFRESH_TOKEN_REQUIRED",
      message: "refreshToken is required",
    });
  }

  const result = await refreshTokenUsecase({
    refreshToken,
    requestContext: getRequestContext(req),
  });

  if (result?.user) result.user = sanitizeAuthUser(result.user);

  return res.status(200).json({ success: true, data: result });
}

async function logout(req, res) {
  // authenticate middleware must set req.user
  const actorId = req.user?.id;
  if (!actorId) {
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });
  }

  const { refreshToken = null, allDevices = false } = req.body || {};
  const result = await logoutUsecase({
    refreshToken,
    allDevices: Boolean(allDevices),
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  return res.status(200).json({ success: true, data: result });
}

module.exports = {
  login,
  refresh,
  logout,
};
