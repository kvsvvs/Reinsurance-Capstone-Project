// src/presentation/routes/dashboard.routes.js
"use strict";

const express = require("express");

const asyncHandler = require("../../../shared/utils/asyncHandler");

const requestContext = require("../middlewares/requestContext");
const authenticateJwt = require("../middlewares/authenticateJwt");
const requirePermission = require("../middlewares/requirePermission");

const dashboardController = require("../controllers/dashboard.controller");

const { PERMISSIONS } = require("../../../shared/constants/permissions");

const router = express.Router();

router.use(requestContext);
router.use(authenticateJwt);

router.get(
  "/exposure-by-lob",
  requirePermission([PERMISSIONS.DASHBOARD_READ]),
  asyncHandler(dashboardController.exposureByLob),
);

router.get(
  "/claims-ratio",
  requirePermission([PERMISSIONS.DASHBOARD_READ]),
  asyncHandler(dashboardController.claimsRatio),
);

router.get(
  "/reinsurer-distribution",
  requirePermission([PERMISSIONS.DASHBOARD_READ]),
  asyncHandler(dashboardController.reinsurerDistribution),
);

router.get(
  "/loss-ratio-trend",
  requirePermission([PERMISSIONS.DASHBOARD_READ]),
  asyncHandler(dashboardController.lossRatioTrend),
);

module.exports = router;
