// src/presentation/controllers/users.controller.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

const createUserUsecase = require("../../../application/usecases/users/createUser.usecase");
const listUsersUsecase = require("../../../application/usecases/users/listUsers.usecase");
const updateUserStatusUsecase = require("../../../application/usecases/users/updateUserStatus.usecase");
const updateUserPermissionsUsecase = require("../../../application/usecases/users/updateUserPermissions.usecase");

function getRequestContext(req) {
  return {
    requestId: req.id || req.headers["x-request-id"] || null,
    ipAddress: req.ip || req.headers["x-forwarded-for"] || null,
    userAgent: req.headers["user-agent"] || null,
  };
}

function toInt(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function sanitizeUser(user) {
  if (!user) return null;
  const u = user?.toObject?.() ? user.toObject() : { ...user };
  delete u.passwordHash;
  return u;
}

async function createUser(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const result = await createUserUsecase({
    payload: req.body,
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  if (result?.user) result.user = sanitizeUser(result.user);

  return res.status(201).json({ success: true, data: result });
}

async function listUsers(req, res) {
  const q = req.query || {};
  const result = await listUsersUsecase({
    page: toInt(q.page, 1),
    limit: toInt(q.limit, 20),
    status: q.status || null,
    role: q.role || null,
    q: q.q || null,
    sortBy: q.sortBy || "createdAt",
    sortOrder: q.sortOrder || "desc",
  });

  // extra safety even if repository/usecase already removed hashes
  result.items = (result.items || []).map(sanitizeUser);

  return res.status(200).json({ success: true, data: result });
}

async function updateUserStatus(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const userId = req.params.userId;
  const { status } = req.body || {};

  const result = await updateUserStatusUsecase({
    userId,
    status,
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  if (result?.user) result.user = sanitizeUser(result.user);

  return res.status(200).json({ success: true, data: result });
}

async function updateUserPermissions(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const userId = req.params.userId;
  const { permissions } = req.body || {};

  const result = await updateUserPermissionsUsecase({
    userId,
    permissions,
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  if (result?.user) result.user = sanitizeUser(result.user);

  return res.status(200).json({ success: true, data: result });
}

module.exports = {
  createUser,
  listUsers,
  updateUserStatus,
  updateUserPermissions,
};
