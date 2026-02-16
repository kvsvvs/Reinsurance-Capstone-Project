// src/presentation/controllers/policies.controller.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

const createDraftPolicyUsecase = require("../../../application/usecases/policies/createDraftPolicy.usecase");
const updateDraftPolicyUsecase = require("../../../application/usecases/policies/updateDraftPolicy.usecase");
const submitPolicyUsecase = require("../../../application/usecases/policies/submitPolicy.usecase");
const approvePolicyUsecase = require("../../../application/usecases/policies/approvePolicy.usecase");
const rejectPolicyUsecase = require("../../../application/usecases/policies/rejectPolicy.usecase");
const endorsePolicyUsecase = require("../../../application/usecases/policies/endorsePolicy.usecase");
const getPolicyDetailsUsecase = require("../../../application/usecases/policies/getPolicyDetails.usecase");
const listPoliciesUsecase = require("../../../application/usecases/policies/listPolicies.usecase");

function getRequestContext(req) {
  return {
    requestId: req.id || req.headers["x-request-id"] || null,
    ipAddress:
      req.ip ||
      req.headers["x-request-id"] ||
      req.headers["x-forwarded-for"] ||
      null,
    userAgent: req.headers["user-agent"] || null,
  };
}

async function createDraft(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const result = await createDraftPolicyUsecase({
    payload: req.body,
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  return res.status(201).json({ success: true, data: result });
}

async function updateDraft(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const result = await updateDraftPolicyUsecase({
    policyId: req.params.policyId,
    patch: req.body,
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  return res.status(200).json({ success: true, data: result });
}

async function submit(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const result = await submitPolicyUsecase({
    policyId: req.params.policyId,
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  return res.status(200).json({ success: true, data: result });
}

async function approve(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const result = await approvePolicyUsecase({
    policyId: req.params.policyId,
    actor: { id: actorId },
    allocationAsOf: req.body?.allocationAsOf || null,
    requestContext: getRequestContext(req),
  });

  return res.status(200).json({ success: true, data: result });
}

async function reject(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const result = await rejectPolicyUsecase({
    policyId: req.params.policyId,
    reason: req.body?.reason || "",
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  return res.status(200).json({ success: true, data: result });
}

async function endorse(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const result = await endorsePolicyUsecase({
    policyId: req.params.policyId,
    patch: req.body,
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  return res.status(200).json({ success: true, data: result });
}

async function getDetails(req, res) {
  const result = await getPolicyDetailsUsecase({
    policyId: req.params.policyId,
    includeDeleted: false,
  });

  return res.status(200).json({ success: true, data: result });
}

async function list(req, res) {
  const result = await listPoliciesUsecase({
    query: req.query || {},
    requestContext: getRequestContext(req),
  });

  return res.status(200).json({ success: true, data: result });
}

module.exports = {
  list,
  createDraft,
  updateDraft,
  submit,
  approve,
  reject,
  endorse,
  getDetails,
};
