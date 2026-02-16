// src/presentation/controllers/reinsurance.controller.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

const calculateAllocationsUsecase = require("../../../application/usecases/reinsurance/calculateAllocations.usecase");
const recalculatePolicyUsecase = require("../../../application/usecases/reinsurance/recalculatePolicy.usecase");
const getPolicyAllocationUsecase = require("../../../application/usecases/reinsurance/getPolicyAllocation.usecase");
const getReinsurerExposureUsecase = require("../../../application/usecases/reinsurance/getReinsurerExposure.usecase");

function getRequestContext(req) {
  return {
    requestId: req.id || req.headers["x-request-id"] || null,
    ipAddress: req.ip || req.headers["x-forwarded-for"] || null,
    userAgent: req.headers["user-agent"] || null,
  };
}

async function calculatePolicy(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const result = await calculateAllocationsUsecase({
    policyId: req.params.policyId,
    actor: { id: actorId },
    persist: Boolean(req.body?.persist),
    asOf: req.body?.asOf || null,
    requestContext: getRequestContext(req),
  });

  return res.status(200).json({ success: true, data: result });
}

async function recalculatePolicy(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const result = await recalculatePolicyUsecase({
    policyId: req.params.policyId,
    actor: { id: actorId },
    asOf: req.body?.asOf || null,
    requestContext: getRequestContext(req),
  });

  return res.status(200).json({ success: true, data: result });
}

async function getPolicyAllocation(req, res) {
  const evRaw = req.query?.endorsementVersion;
  const ev = evRaw !== undefined ? Number(evRaw) : null;

  const result = await getPolicyAllocationUsecase({
    policyId: req.params.policyId,
    endorsementVersion: Number.isFinite(ev) ? ev : null,
  });

  return res.status(200).json({ success: true, data: result });
}

async function getReinsurerExposure(req, res) {
  const result = await getReinsurerExposureUsecase({
    reinsurerId: req.query?.reinsurerId || null,
    asOf: req.query?.asOf || null,
  });

  return res.status(200).json({ success: true, data: result });
}

module.exports = {
  calculatePolicy,
  recalculatePolicy,
  getPolicyAllocation,
  getReinsurerExposure,
};
