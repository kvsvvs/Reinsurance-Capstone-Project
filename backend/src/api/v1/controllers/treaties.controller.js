// src/presentation/controllers/treaties.controller.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

const createTreatyUsecase = require("../../../application/usecases/treaties/createTreaty.usecase");
const updateTreatyUsecase = require("../../../application/usecases/treaties/updateTreaty.usecase");
const listTreatiesUsecase = require("../../../application/usecases/treaties/listTreaties.usecase");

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

  const result = await createTreatyUsecase({
    payload: req.body,
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  return res.status(201).json({ success: true, data: result });
}

async function update(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const result = await updateTreatyUsecase({
    treatyId: req.params.treatyId,
    patch: req.body,
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  return res.status(200).json({ success: true, data: result });
}

async function list(req, res) {
  const q = req.query || {};
  const result = await listTreatiesUsecase({
    page: toInt(q.page, 1),
    limit: toInt(q.limit, 20),
    status: q.status || null,
    treatyType: q.treatyType || null,
    reinsurerId: q.reinsurerId || null,
    lob: q.lob || null,
    asOf: q.asOf || null,
    sortBy: q.sortBy || "priority",
    sortOrder: q.sortOrder || "asc",
  });

  return res.status(200).json({ success: true, data: result });
}

module.exports = {
  create,
  update,
  list,
};
