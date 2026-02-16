// src/application/usecases/reinsurers/listReinsurers.usecase.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

const ReinsurerRepository = require("../../../infrastructure/db/repositories/ReinsurerRepository");
const {
  REINSURER_RATING,
  REINSURER_STATUS,
} = require("../../../config/constants");

module.exports = async function listReinsurersUsecase({
  page = 1,
  limit = 20,
  status = null,
  rating = null,
  q = null,
  sortBy = "name",
  sortOrder = "asc",
  includeDeleted = false,
} = {}) {
  const p = Number(page);
  const l = Number(limit);

  if (!Number.isInteger(p) || p < 1)
    throw new ValidationError({
      code: "INVALID_PAGE",
      message: "page must be >= 1",
    });
  if (!Number.isInteger(l) || l < 1 || l > 100)
    throw new ValidationError({
      code: "INVALID_LIMIT",
      message: "limit must be 1..100",
    });

  if (
    status &&
    !Object.values(REINSURER_STATUS).includes(String(status).toUpperCase())
  ) {
    throw new ValidationError({
      code: "INVALID_STATUS",
      message: `status must be one of: ${Object.values(REINSURER_STATUS).join(", ")}`,
    });
  }
  if (
    rating &&
    !Object.values(REINSURER_RATING).includes(String(rating).toUpperCase())
  ) {
    throw new ValidationError({
      code: "INVALID_RATING",
      message: `rating must be one of: ${Object.values(REINSURER_RATING).join(", ")}`,
    });
  }

  const sort = {};
  sort[String(sortBy || "name")] =
    String(sortOrder).toLowerCase() === "desc" ? -1 : 1;

  const result = await ReinsurerRepository.list({
    page: p,
    limit: l,
    filters: {
      ...(status ? { status: String(status).toUpperCase() } : {}),
      ...(rating ? { rating: String(rating).toUpperCase() } : {}),
      ...(q ? { q: String(q).trim() } : {}),
    },
    sort,
    includeDeleted,
  });

  return {
    items: result.items,
    page: result.page,
    limit: result.limit,
    total: result.total,
    totalPages: result.totalPages,
    meta: {
      status: status ? String(status).toUpperCase() : null,
      rating: rating ? String(rating).toUpperCase() : null,
      q: q ? String(q).trim() : null,
      sortBy: String(sortBy || "name"),
      sortOrder: sort[String(sortBy || "name")] === -1 ? "desc" : "asc",
      includeDeleted: Boolean(includeDeleted),
    },
  };
};
