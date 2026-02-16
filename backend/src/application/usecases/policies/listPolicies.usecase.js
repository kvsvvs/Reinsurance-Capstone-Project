// src/application/usecases/policies/listPolicies.usecase.js
"use strict";

const PolicyRepository = require("../../../infrastructure/db/repositories/PolicyRepository");

function toInt(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeSort({ sortBy, sortOrder } = {}) {
  const by = String(sortBy || "createdAt");
  const order = String(sortOrder || "desc").toLowerCase() === "asc" ? 1 : -1;

  // map to mongoose sort object
  return { [by]: order };
}

module.exports = async function listPoliciesUsecase({ query = {} } = {}) {
  const page = Math.max(1, toInt(query.page, 1));
  const limit = Math.min(100, Math.max(1, toInt(query.limit, 10)));

  const status = query.status ? String(query.status).toUpperCase() : null;
  const lob = query.lob ? String(query.lob).toUpperCase() : null;
  const q = query.q ? String(query.q).trim() : null;

  const sort = normalizeSort({
    sortBy: query.sortBy,
    sortOrder: query.sortOrder,
  });

  const result = await PolicyRepository.list(
    {
      status,
      lineOfBusiness: lob,
      q,
      page,
      limit,
      sort,
      includeDeleted: false,
    },
    {},
  );

  return result;
};
