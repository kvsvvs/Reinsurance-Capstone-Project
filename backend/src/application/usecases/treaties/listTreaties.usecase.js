// src/application/usecases/treaties/listTreaties.usecase.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

const TreatyRepository = require("../../../infrastructure/db/repositories/TreatyRepository");
const { TREATY_TYPE_VALUES } = require("../../../shared/constants/reinsurance");
const { LINE_OF_BUSINESS_VALUES } = require("../../../shared/constants/policy");


module.exports = async function listTreatiesUsecase({
  page = 1,
  limit = 20,
  status = null,
  treatyType = null,
  reinsurerId = null,
  lob = null,
  asOf = null,
  sortBy = "priority",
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

  if (treatyType && !TREATY_TYPE_VALUES.includes(treatyType)) {
    throw new ValidationError({
      code: "INVALID_TREATY_TYPE",
      message: "Invalid treatyType",
    });
  }
  if (lob && !LINE_OF_BUSINESS_VALUES.includes(lob)) {
    throw new ValidationError({ code: "INVALID_LOB", message: "Invalid lob" });
  }

  let asOfDate = null;
  if (asOf) {
    asOfDate = new Date(asOf);
    if (!Number.isFinite(asOfDate.getTime())) {
      throw new ValidationError({
        code: "INVALID_DATE",
        message: "asOf must be a valid date",
      });
    }
  }

  const sort = {};
  const order = String(sortOrder).toLowerCase() === "desc" ? -1 : 1;
  sort[sortBy] = order;

  const result = await TreatyRepository.list({
    page: p,
    limit: l,
    filters: {
      ...(status ? { status } : {}),
      ...(treatyType ? { treatyType } : {}),
      ...(reinsurerId ? { reinsurerId } : {}),
      ...(lob ? { applicableLOBs: lob } : {}),
      ...(asOfDate ? { asOf: asOfDate } : {}),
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
      status,
      treatyType,
      reinsurerId,
      lob,
      asOf: asOfDate ? asOfDate.toISOString() : null,
      sortBy,
      sortOrder: order === -1 ? "desc" : "asc",
      includeDeleted: Boolean(includeDeleted),
    },
  };
};
