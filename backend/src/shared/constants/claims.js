// src/shared/constants/claims.js
"use strict";

const CLAIM_STATUS = Object.freeze({
  SUBMITTED: "SUBMITTED",
  IN_REVIEW: "IN_REVIEW",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  SETTLED: "SETTLED",
});

const CLAIM_STATUS_VALUES = Object.freeze(Object.values(CLAIM_STATUS));

const CLAIM_WORKFLOW = Object.freeze({
  TRANSITIONS: Object.freeze({
    [CLAIM_STATUS.SUBMITTED]: Object.freeze([CLAIM_STATUS.IN_REVIEW]),
    [CLAIM_STATUS.IN_REVIEW]: Object.freeze([
      CLAIM_STATUS.APPROVED,
      CLAIM_STATUS.REJECTED,
    ]),
    [CLAIM_STATUS.APPROVED]: Object.freeze([CLAIM_STATUS.SETTLED]),
    [CLAIM_STATUS.REJECTED]: Object.freeze([]),
    [CLAIM_STATUS.SETTLED]: Object.freeze([]),
  }),
});

module.exports = {
  CLAIM_STATUS,
  CLAIM_STATUS_VALUES,
  CLAIM_WORKFLOW,
};
