// src/presentation/controllers/claims.controller.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

const submitClaimUsecase = require("../../../application/usecases/claims/submitClaim.usecase");
const reviewClaimUsecase = require("../../../application/usecases/claims/reviewClaim.usecase");
const approveClaimUsecase = require("../../../application/usecases/claims/approveClaim.usecase");
const rejectClaimUsecase = require("../../../application/usecases/claims/rejectClaim.usecase");
const settleClaimUsecase = require("../../../application/usecases/claims/settleClaim.usecase");
const getClaimDetailsUsecase = require("../../../application/usecases/claims/getClaimDetails.usecase");
const listClaimsUsecase = require("../../../application/usecases/claims/listClaims.usecase");

function getRequestContext(req) {
  return {
    requestId: req.id || req.headers["x-request-id"] || null,
    ipAddress: req.ip || req.headers["x-forwarded-for"] || null,
    userAgent: req.headers["user-agent"] || null,
  };
}

async function submit(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const { policyId, claimAmount, incidentDate, reportedDate, remarks } =
    req.body || {};
  const result = await submitClaimUsecase({
    policyId,
    claimAmount,
    incidentDate,
    reportedDate,
    remarks,
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  return res.status(201).json({ success: true, data: result });
}

async function review(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const result = await reviewClaimUsecase({
    claimId: req.params.claimId,
    actor: { id: actorId },
    remarks: req.body?.remarks || "",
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

  const result = await approveClaimUsecase({
    claimId: req.params.claimId,
    approvedAmount: req.body?.approvedAmount,
    actor: { id: actorId },
    remarks: req.body?.remarks || "",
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

  const result = await rejectClaimUsecase({
    claimId: req.params.claimId,
    reason: req.body?.reason || "",
    actor: { id: actorId },
    requestContext: getRequestContext(req),
  });

  return res.status(200).json({ success: true, data: result });
}

async function settle(req, res) {
  const actorId = req.user?.id;
  if (!actorId)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "Authenticated user is required",
    });

  const result = await settleClaimUsecase({
    claimId: req.params.claimId,
    actor: { id: actorId },
    remarks: req.body?.remarks || "",
    requestContext: getRequestContext(req),
  });

  return res.status(200).json({ success: true, data: result });
}

async function getDetails(req, res) {
  const result = await getClaimDetailsUsecase({ claimId: req.params.claimId });
  return res.status(200).json({ success: true, data: result });
}

async function list(req, res) {
  const query = req.query || {};

  // UI -> DB sort translation (AntD style sortBy/sortOrder -> Mongoose sort string)
  let sort = "-reportedDate"; // default
  if (query.sortBy) {
    const order =
      String(query.sortOrder || "desc").toLowerCase() === "asc" ? "" : "-";
    sort = `${order}${String(query.sortBy).trim()}`;
  }

  const result = await listClaimsUsecase({
    q: query.q || undefined,
    status: query.status || undefined,
    policyId: query.policyId || undefined,
    handledBy: query.handledBy || undefined,
    fraudFlag:
      query.fraudFlag === undefined ||
      query.fraudFlag === null ||
      query.fraudFlag === ""
        ? undefined
        : String(query.fraudFlag).toLowerCase() === "true",
    reportedFrom: query.reportedFrom || undefined,
    reportedTo: query.reportedTo || undefined,
    page: query.page ? Number(query.page) : undefined,
    limit: query.limit ? Number(query.limit) : undefined,
    sort,
    requestContext: getRequestContext(req),
  });

  return res.status(200).json({ success: true, data: result });
}

module.exports = {
  submit,
  review,
  approve,
  reject,
  settle,
  getDetails,
  list,
};
