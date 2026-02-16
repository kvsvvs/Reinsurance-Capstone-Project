// src/application/usecases/reinsurers/createReinsurer.usecase.js
"use strict";

const mongoose = require("mongoose");

const ValidationError = require("../../../shared/errors/ValidationError");
const ConflictError = require("../../../shared/errors/ConflictError");

const ReinsurerRepository = require("../../../infrastructure/db/repositories/ReinsurerRepository");
const AuditLogRepository = require("../../../infrastructure/db/repositories/AuditLogRepository");

const {
  REINSURER_RATING,
  REINSURER_STATUS,
} = require("../../../config/constants");

module.exports = async function createReinsurerUsecase({
  payload,
  actor,
  requestContext = {},
} = {}) {
  if (!actor?.id)
    throw new ValidationError({
      code: "ACTOR_REQUIRED",
      message: "actor.id is required",
    });
  if (!payload || typeof payload !== "object")
    throw new ValidationError({
      code: "PAYLOAD_REQUIRED",
      message: "payload is required",
    });

  const name = String(payload.name || "").trim();
  const code = String(payload.code || "")
    .trim()
    .toUpperCase();
  const country = String(payload.country || "").trim();
  const rating = String(payload.rating || "")
    .trim()
    .toUpperCase();
  const contactEmail = String(payload.contactEmail || "")
    .trim()
    .toLowerCase();
  const status = String(payload.status || REINSURER_STATUS.ACTIVE)
    .trim()
    .toUpperCase();

  if (name.length < 2)
    throw new ValidationError({
      code: "INVALID_NAME",
      message: "name must be at least 2 characters",
    });
  if (code.length < 2)
    throw new ValidationError({
      code: "INVALID_CODE",
      message: "code must be at least 2 characters",
    });
  if (!country)
    throw new ValidationError({
      code: "INVALID_COUNTRY",
      message: "country is required",
    });
  if (!Object.values(REINSURER_RATING).includes(rating)) {
    throw new ValidationError({
      code: "INVALID_RATING",
      message: `rating must be one of: ${Object.values(REINSURER_RATING).join(", ")}`,
    });
  }
  if (!contactEmail.includes("@"))
    throw new ValidationError({
      code: "INVALID_EMAIL",
      message: "contactEmail must be valid",
    });
  if (!Object.values(REINSURER_STATUS).includes(status)) {
    throw new ValidationError({
      code: "INVALID_STATUS",
      message: `status must be one of: ${Object.values(REINSURER_STATUS).join(", ")}`,
    });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const existing = await ReinsurerRepository.findByCode(code, {
      session,
      includeDeleted: true,
    });
    if (existing) {
      throw new ConflictError({
        code: "REINSURER_CODE_EXISTS",
        message: "A reinsurer with this code already exists",
        details: { code },
      });
    }

    const reinsurer = await ReinsurerRepository.create(
      { name, code, country, rating, contactEmail, status },
      { actorId: actor.id, session },
    );

    await AuditLogRepository.record(
      {
        requestId: requestContext.requestId,
        entityType: "REINSURER",
        entityId: reinsurer.id,
        action: "CREATE",
        oldValue: null,
        newValue: {
          name: reinsurer.name,
          code: reinsurer.code,
          country: reinsurer.country,
          rating: reinsurer.rating,
          contactEmail: reinsurer.contactEmail,
          status: reinsurer.status,
        },
        performedBy: actor.id,
        performedAt: new Date(),
        ipAddress: requestContext.ipAddress || null,
        userAgent: requestContext.userAgent || null,
      },
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    return { reinsurer };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
