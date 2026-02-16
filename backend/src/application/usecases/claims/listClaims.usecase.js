// src/application/usecases/claims/listClaims.usecase.js
"use strict";

const ClaimRepository = require("../../../infrastructure/db/repositories/ClaimRepository");

module.exports = async function listClaimsUsecase({
  q,
  status,
  policyId,
  handledBy,
  fraudFlag,
  reportedFrom,
  reportedTo,
  page,
  limit,
  sort,
  includeDeleted = false,
} = {}) {
  return ClaimRepository.list(
    {
      q,
      status,
      policyId,
      handledBy,
      fraudFlag,
      reportedFrom,
      reportedTo,
      page,
      limit,
      sort,
      includeDeleted,
    },
    {},
  );
};
