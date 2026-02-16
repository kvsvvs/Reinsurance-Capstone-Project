// src/presentation/routes/reinsurance.routes.js
"use strict";

const express = require("express");

const asyncHandler = require("../../../shared/utils/asyncHandler");

const requestContext = require("../middlewares/requestContext");
const authenticateJwt = require("../middlewares/authenticateJwt");
const requirePermission = require("../middlewares/requirePermission");
const validateRequest = require("../middlewares/validateRequest");

const reinsuranceController = require("../controllers/reinsurance.controller");

const { PERMISSIONS } = require("../../../shared/constants/permissions");

const router = express.Router();

router.use(requestContext);
router.use(authenticateJwt);

router.post(
  "/policies/:policyId/calculate",
  requirePermission([PERMISSIONS.ALLOCATION_RECALCULATE]),
  validateRequest((req) => {
    const b = req.body || {};
    if (b.asOf !== undefined && b.asOf !== null) {
      const d = new Date(b.asOf);
      if (!Number.isFinite(d.getTime()))
        throw new (require("../../shared/errors/ValidationError"))({
          code: "VALIDATION_ERROR",
          message: "asOf must be valid",
        });
    }
    if (
      b.persist !== undefined &&
      b.persist !== null &&
      typeof b.persist !== "boolean"
    ) {
      throw new (require("../../shared/errors/ValidationError"))({
        code: "VALIDATION_ERROR",
        message: "persist must be boolean",
      });
    }
  }),
  asyncHandler(reinsuranceController.calculatePolicy),
);

router.post(
  "/policies/:policyId/recalculate",
  requirePermission([PERMISSIONS.ALLOCATION_RECALCULATE]),
  validateRequest((req) => {
    const b = req.body || {};
    if (b.asOf !== undefined && b.asOf !== null) {
      const d = new Date(b.asOf);
      if (!Number.isFinite(d.getTime()))
        throw new (require("../../shared/errors/ValidationError"))({
          code: "VALIDATION_ERROR",
          message: "asOf must be valid",
        });
    }
  }),
  asyncHandler(reinsuranceController.recalculatePolicy),
);

router.get(
  "/policies/:policyId/allocation",
  requirePermission([PERMISSIONS.ALLOCATION_READ]),
  asyncHandler(reinsuranceController.getPolicyAllocation),
);

router.get(
  "/reinsurers/exposure",
  requirePermission([PERMISSIONS.REINSURER_READ]),
  asyncHandler(reinsuranceController.getReinsurerExposure),
);

module.exports = router;
