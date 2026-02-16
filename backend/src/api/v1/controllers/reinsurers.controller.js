// src/presentation/controllers/reinsurers.controller.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

const createReinsurerUsecase = require("../../../application/usecases/reinsurers/createReinsurer.usecase");
const listReinsurersUsecase = require("../../../application/usecases/reinsurers/listReinsurers.usecase");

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

async function create(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const result = await createReinsurerUsecase({
    payload: req.body,
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  return res.status(201).json({ success: true, data: result });
}

async function list(req, res) {
  const q = req.query || {};
  const result = await listReinsurersUsecase({
    page: toInt(q.page, 1),
    limit: toInt(q.limit, 20),
    status: q.status || null,
    rating: q.rating || null,
    q: q.q || null,
    sortBy: q.sortBy || "name",
    sortOrder: q.sortOrder || "asc",
  });

  return res.status(200).json({ success: true, data: result });
}

module.exports = {
  create,
  list,
};
