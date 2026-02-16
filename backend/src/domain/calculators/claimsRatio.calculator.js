// src/domain/calculators/claimsRatio.calculator.js
"use strict";

const ValidationError = require("../../shared/errors/ValidationError");
const { isNumber, round } = require("../../shared/utils/math");

function calculateClaimsRatio({ totalClaims, totalPremium } = {}) {
  const claims = Number(totalClaims);
  const premium = Number(totalPremium);

  if (!isNumber(claims) || claims < 0) {
    throw new ValidationError({
      code: "INVALID_TOTAL_CLAIMS",
      message: "totalClaims must be a non-negative number",
      details: { totalClaims },
    });
  }

  if (!isNumber(premium) || premium < 0) {
    throw new ValidationError({
      code: "INVALID_TOTAL_PREMIUM",
      message: "totalPremium must be a non-negative number",
      details: { totalPremium },
    });
  }

  if (premium === 0) {
    return { ratio: claims === 0 ? 0 : 1, percent: claims === 0 ? 0 : 100 };
  }

  const ratio = claims / premium;
  const percent = ratio * 100;

  return {
    ratio: round(ratio, 4),
    percent: round(percent, 2),
  };
}

module.exports = {
  calculateClaimsRatio,
};
