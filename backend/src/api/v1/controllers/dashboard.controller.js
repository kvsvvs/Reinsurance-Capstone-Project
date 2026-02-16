// src/presentation/controllers/dashboard.controller.js
"use strict";

const getExposureByLobUsecase = require("../../../application/usecases/dashboard/getExposureByLob.usecase");
const getClaimsRatioUsecase = require("../../../application/usecases/dashboard/getClaimsRatio.usecase");
const getReinsurerDistributionUsecase = require("../../../application/usecases/dashboard/getReinsurerDistribution.usecase");
const getLossRatioTrendUsecase = require("../../../application/usecases/dashboard/getLossRatioTrend.usecase");

function toInt(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

async function exposureByLob(req, res) {
  const result = await getExposureByLobUsecase({
    status: req.query?.status || "ACTIVE",
    asOf: req.query?.asOf || null,
  });

  return res.status(200).json({ success: true, data: result });
}

async function claimsRatio(req, res) {
  const result = await getClaimsRatioUsecase({
    asOf: req.query?.asOf || null,
    from: req.query?.from || null,
    to: req.query?.to || null,
  });

  return res.status(200).json({ success: true, data: result });
}

async function reinsurerDistribution(req, res) {
  const result = await getReinsurerDistributionUsecase({
    asOf: req.query?.asOf || null,
  });

  return res.status(200).json({ success: true, data: result });
}

async function lossRatioTrend(req, res) {
  const result = await getLossRatioTrendUsecase({
    months: toInt(req.query?.months, 6),
    end: req.query?.end || null,
  });

  return res.status(200).json({ success: true, data: result });
}

module.exports = {
  exposureByLob,
  claimsRatio,
  reinsurerDistribution,
  lossRatioTrend,
};
